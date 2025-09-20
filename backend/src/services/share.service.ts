import { Share, Album } from '@prisma/client';
import prisma from '../lib/prisma';
import { randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';

export interface CreateShareData {
  password?: string;
  expiry?: Date;
  maxViews?: number;
  allowDownload?: boolean;
}

export interface ShareWithAlbum extends Share {
  album: Album;
}

export class ShareService {
  async createShare(
    albumId: string,
    userId: string,
    data: CreateShareData
  ): Promise<Share & { shareUrl: string }> {
    // Check album ownership
    const album = await prisma.album.findUnique({
      where: { id: albumId },
    });

    if (!album) {
      throw new Error('Album not found');
    }

    if (album.userId !== userId) {
      throw new Error('Unauthorized');
    }

    // Generate unique short code
    const shortCode = await this.generateUniqueShortCode();

    // Hash password if provided
    let hashedPassword = null;
    if (data.password) {
      hashedPassword = await bcrypt.hash(data.password, 10);
    }

    // Create share
    const share = await prisma.share.create({
      data: {
        albumId,
        userId,
        shortCode,
        password: hashedPassword,
        expiry: data.expiry,
        maxViews: data.maxViews,
        allowDownload: data.allowDownload || false,
      },
    });

    const shareUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/s/${shortCode}`;

    return { ...share, shareUrl };
  }

  async getShareByCode(shortCode: string, password?: string): Promise<ShareWithAlbum | null> {
    const share = await prisma.share.findUnique({
      where: { shortCode },
      include: {
        album: {
          include: {
            pages: {
              orderBy: { orderIndex: 'asc' },
            },
          },
        },
      },
    });

    if (!share) {
      return null;
    }

    // Check expiry
    if (share.expiry && new Date(share.expiry) < new Date()) {
      throw new Error('Share link has expired');
    }

    // Check max views
    if (share.maxViews && share.viewCount >= share.maxViews) {
      const error = new Error('Maximum views exceeded');
      (error as any).statusCode = 403;
      throw error;
    }

    // Check password
    if (share.password) {
      if (!password) {
        const error = new Error('Password required');
        (error as any).statusCode = 401;
        throw error;
      }

      const isValid = await bcrypt.compare(password, share.password);
      if (!isValid) {
        const error = new Error('Invalid password');
        (error as any).statusCode = 401;
        throw error;
      }
    }

    // Increment view count
    await prisma.share.update({
      where: { id: share.id },
      data: { viewCount: { increment: 1 } },
    });

    return share as ShareWithAlbum;
  }

  async getAlbumShares(albumId: string, userId: string): Promise<Share[]> {
    // Check ownership
    const album = await prisma.album.findUnique({
      where: { id: albumId },
    });

    if (!album || album.userId !== userId) {
      throw new Error('Unauthorized');
    }

    const shares = await prisma.share.findMany({
      where: { albumId },
      orderBy: { createdAt: 'desc' },
    });

    return shares;
  }

  async deleteShare(shareId: string, userId: string): Promise<void> {
    const share = await prisma.share.findUnique({
      where: { id: shareId },
      include: { album: true },
    });

    if (!share) {
      throw new Error('Share not found');
    }

    if (share.album.userId !== userId) {
      throw new Error('Unauthorized');
    }

    await prisma.share.delete({
      where: { id: shareId },
    });
  }

  async canDownload(shortCode: string): Promise<boolean> {
    const share = await prisma.share.findUnique({
      where: { shortCode },
    });

    return share?.allowDownload || false;
  }

  private async generateUniqueShortCode(length: number = 8): Promise<string> {
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      const code = randomBytes(length)
        .toString('base64')
        .replace(/[^a-zA-Z0-9]/g, '')
        .substring(0, length);

      const existing = await prisma.share.findUnique({
        where: { shortCode: code },
      });

      if (!existing) {
        return code;
      }

      attempts++;
    }

    throw new Error('Failed to generate unique share code');
  }
}

export default new ShareService();