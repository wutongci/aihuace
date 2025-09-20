import { MediaFile, FileType } from '@prisma/client';
import prisma from '../lib/prisma';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export class MediaService {
  private readonly MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
  private readonly ALLOWED_IMAGE_TYPES = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  private readonly ALLOWED_VIDEO_TYPES = ['.mp4', '.avi', '.mov', '.wmv'];
  private readonly ALLOWED_AUDIO_TYPES = ['.mp3', '.wav', '.ogg', '.m4a'];
  private readonly ALLOWED_DOCUMENT_TYPES = ['.pdf', '.doc', '.docx'];

  async uploadFile(userId: string, file: Express.Multer.File): Promise<MediaFile> {
    if (!file) {
      throw new Error('No file provided');
    }

    // Check file size
    if (file.size > this.MAX_FILE_SIZE) {
      const error = new Error('File size exceeds 100MB limit');
      (error as any).statusCode = 413;
      throw error;
    }

    // Determine file type
    const fileType = this.getFileType(file.originalname);
    if (!fileType) {
      throw new Error('Unsupported file type');
    }

    // Check user storage limit
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const newStorageUsed = BigInt(user.storageUsed) + BigInt(file.size);
    if (newStorageUsed > BigInt(user.storageLimit)) {
      throw new Error('Storage limit exceeded');
    }

    // Generate storage path
    const fileId = uuidv4();
    const extension = path.extname(file.originalname);
    const storagePath = `uploads/${userId}/${fileId}${extension}`;

    // TODO: Actually save file to storage (S3, local filesystem, etc.)
    // For now, we'll just save the metadata

    // Save file metadata to database
    const mediaFile = await prisma.mediaFile.create({
      data: {
        userId,
        originalName: file.originalname,
        storagePath,
        cdnUrl: `https://cdn.example.com/${storagePath}`,
        fileType,
        fileSize: BigInt(file.size),
        metadata: {
          mimeType: file.mimetype,
          uploadedAt: new Date().toISOString(),
        },
      },
    });

    // Update user storage
    await prisma.user.update({
      where: { id: userId },
      data: {
        storageUsed: newStorageUsed,
      },
    });

    return mediaFile;
  }

  async getFile(fileId: string, userId: string): Promise<MediaFile | null> {
    const file = await prisma.mediaFile.findUnique({
      where: { id: fileId },
    });

    // Check ownership
    if (file && file.userId !== userId) {
      return null;
    }

    return file;
  }

  async getUserFiles(
    userId: string,
    options: {
      fileType?: FileType;
      page?: number;
      limit?: number;
    } = {}
  ): Promise<{ items: MediaFile[]; total: number }> {
    const page = options.page || 1;
    const limit = options.limit || 50;
    const skip = (page - 1) * limit;

    const where: any = { userId };
    if (options.fileType) {
      where.fileType = options.fileType;
    }

    const [items, total] = await Promise.all([
      prisma.mediaFile.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.mediaFile.count({ where }),
    ]);

    return { items, total };
  }

  async deleteFile(fileId: string, userId: string): Promise<void> {
    const file = await prisma.mediaFile.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      throw new Error('File not found');
    }

    if (file.userId !== userId) {
      throw new Error('Unauthorized');
    }

    // TODO: Delete actual file from storage

    // Delete from database
    await prisma.mediaFile.delete({
      where: { id: fileId },
    });

    // Update user storage
    await prisma.user.update({
      where: { id: userId },
      data: {
        storageUsed: {
          decrement: file.fileSize,
        },
      },
    });
  }

  private getFileType(filename: string): FileType | null {
    const extension = path.extname(filename).toLowerCase();

    if (this.ALLOWED_IMAGE_TYPES.includes(extension)) {
      return FileType.IMAGE;
    }
    if (this.ALLOWED_VIDEO_TYPES.includes(extension)) {
      return FileType.VIDEO;
    }
    if (this.ALLOWED_AUDIO_TYPES.includes(extension)) {
      return FileType.AUDIO;
    }
    if (this.ALLOWED_DOCUMENT_TYPES.includes(extension)) {
      return FileType.DOCUMENT;
    }

    return null;
  }
}

export default new MediaService();