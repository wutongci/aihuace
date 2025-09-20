import { Album, Page, AlbumStatus, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export interface CreateAlbumData {
  title: string;
  description?: string;
  templateId?: string;
  settings?: Record<string, any>;
}

export interface UpdateAlbumData {
  title?: string;
  description?: string;
  coverImage?: string;
  settings?: Record<string, any>;
  status?: AlbumStatus;
}

export interface CreatePageData {
  title?: string;
  content?: string;
  layout?: Record<string, any>;
  styles?: Record<string, any>;
  orderIndex: number;
}

export interface AlbumWithPages extends Album {
  pages: Page[];
}

export class AlbumService {
  async createAlbum(userId: string, data: CreateAlbumData): Promise<Album> {
    // Validate title length
    if (data.title.length > 200) {
      throw new Error('Title must be 200 characters or less');
    }

    const album = await prisma.album.create({
      data: {
        userId,
        title: data.title,
        description: data.description,
        templateId: data.templateId,
        settings: data.settings || {},
      },
    });

    return album;
  }

  async getAlbumById(albumId: string, userId?: string): Promise<AlbumWithPages | null> {
    const album = await prisma.album.findUnique({
      where: { id: albumId },
      include: { pages: { orderBy: { orderIndex: 'asc' } } },
    });

    // Check ownership if userId provided
    if (album && userId && album.userId !== userId && album.status !== 'PUBLISHED') {
      return null;
    }

    // Increment view count for published albums
    if (album && album.status === 'PUBLISHED') {
      await prisma.album.update({
        where: { id: albumId },
        data: { viewCount: { increment: 1 } },
      });
    }

    return album;
  }

  async getUserAlbums(
    userId: string,
    options: {
      page?: number;
      limit?: number;
      status?: AlbumStatus;
    } = {}
  ): Promise<{ items: Album[]; total: number; page: number; limit: number }> {
    const page = options.page || 1;
    const limit = options.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.AlbumWhereInput = {
      userId,
      ...(options.status && { status: options.status }),
    };

    const [items, total] = await Promise.all([
      prisma.album.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.album.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  async updateAlbum(albumId: string, userId: string, data: UpdateAlbumData): Promise<Album> {
    // Check ownership
    const album = await prisma.album.findUnique({
      where: { id: albumId },
    });

    if (!album) {
      throw new Error('Album not found');
    }

    if (album.userId !== userId) {
      throw new Error('Unauthorized');
    }

    // Validate title length if provided
    if (data.title && data.title.length > 200) {
      throw new Error('Title must be 200 characters or less');
    }

    // Set publishedAt if status changes to published
    const updateData: any = { ...data };
    if (data.status === 'PUBLISHED' && album.status !== 'PUBLISHED') {
      updateData.publishedAt = new Date();
    }

    const updatedAlbum = await prisma.album.update({
      where: { id: albumId },
      data: updateData,
    });

    return updatedAlbum;
  }

  async deleteAlbum(albumId: string, userId: string): Promise<void> {
    // Check ownership
    const album = await prisma.album.findUnique({
      where: { id: albumId },
    });

    if (!album) {
      throw new Error('Album not found');
    }

    if (album.userId !== userId) {
      throw new Error('Unauthorized');
    }

    await prisma.album.delete({
      where: { id: albumId },
    });
  }

  async createPage(albumId: string, userId: string, data: CreatePageData): Promise<Page> {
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

    const page = await prisma.page.create({
      data: {
        albumId,
        title: data.title,
        content: data.content,
        layout: data.layout || {},
        styles: data.styles || {},
        orderIndex: data.orderIndex,
      },
    });

    return page;
  }

  async updatePage(pageId: string, userId: string, data: Partial<CreatePageData>): Promise<Page> {
    // Check ownership through album
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: { album: true },
    });

    if (!page) {
      throw new Error('Page not found');
    }

    if (page.album.userId !== userId) {
      throw new Error('Unauthorized');
    }

    const updatedPage = await prisma.page.update({
      where: { id: pageId },
      data: {
        title: data.title,
        content: data.content,
        layout: data.layout,
        styles: data.styles,
        orderIndex: data.orderIndex,
      },
    });

    return updatedPage;
  }

  async deletePage(pageId: string, userId: string): Promise<void> {
    // Check ownership through album
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: { album: true },
    });

    if (!page) {
      throw new Error('Page not found');
    }

    if (page.album.userId !== userId) {
      throw new Error('Unauthorized');
    }

    await prisma.page.delete({
      where: { id: pageId },
    });
  }

  async getAlbumPages(albumId: string): Promise<Page[]> {
    const pages = await prisma.page.findMany({
      where: { albumId },
      orderBy: { orderIndex: 'asc' },
    });

    return pages;
  }
}

export default new AlbumService();