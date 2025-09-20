import { Express } from 'express';
import prisma from '../lib/prisma';
import albumService from './album.service';
import { AlbumWithPages } from './album.service';

export interface ConversionResult {
  album: AlbumWithPages;
}

export class DocumentService {
  private readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  private readonly SUPPORTED_TYPES = ['.docx', '.doc', '.pdf'];

  async convertDocument(
    userId: string,
    file: Express.Multer.File,
    templateId?: string
  ): Promise<ConversionResult> {
    // Validate file
    if (!file) {
      throw new Error('No file provided');
    }

    // Check file size
    if (file.size > this.MAX_FILE_SIZE) {
      throw new Error('File size exceeds 10MB limit');
    }

    // Check file type
    const fileExtension = this.getFileExtension(file.originalname);
    if (!this.SUPPORTED_TYPES.includes(fileExtension)) {
      throw new Error(`Unsupported file type. Supported types: ${this.SUPPORTED_TYPES.join(', ')}`);
    }

    try {
      // Extract content from document
      const { title, pages } = await this.extractDocumentContent(file);

      // Create album
      const album = await albumService.createAlbum(userId, {
        title: title || 'Converted Document',
        description: `Converted from ${file.originalname}`,
        templateId,
        settings: {
          sourceFile: file.originalname,
          conversionDate: new Date().toISOString(),
        },
      });

      // Create pages
      for (let i = 0; i < pages.length; i++) {
        await albumService.createPage(album.id, userId, {
          title: pages[i].title,
          content: pages[i].content,
          layout: pages[i].layout || {},
          styles: pages[i].styles || {},
          orderIndex: i,
        });
      }

      // Get complete album with pages
      const completeAlbum = await albumService.getAlbumById(album.id, userId);

      if (!completeAlbum) {
        throw new Error('Failed to retrieve created album');
      }

      return { album: completeAlbum };
    } catch (error: any) {
      // Check if it's a conversion error
      if (error.message.includes('corrupt') || error.message.includes('invalid')) {
        const conversionError = new Error('Document conversion failed');
        (conversionError as any).code = 'CONVERSION_FAILED';
        throw conversionError;
      }
      throw error;
    }
  }

  private getFileExtension(filename: string): string {
    const lastDot = filename.lastIndexOf('.');
    if (lastDot === -1) return '';
    return filename.substring(lastDot).toLowerCase();
  }

  private async extractDocumentContent(file: Express.Multer.File): Promise<{
    title: string;
    pages: Array<{
      title?: string;
      content: string;
      layout?: Record<string, any>;
      styles?: Record<string, any>;
    }>;
  }> {
    // TODO: Implement actual document parsing using libraries like
    // - mammoth for Word documents
    // - pdf-parse for PDF documents

    // For now, return mock data for testing
    const mockPages = [
      {
        title: 'Page 1',
        content: 'This is the content of the first page extracted from the document.',
        layout: { template: 'default' },
        styles: { fontFamily: 'Arial', fontSize: '14px' },
      },
      {
        title: 'Page 2',
        content: 'This is the content of the second page.',
        layout: { template: 'default' },
        styles: { fontFamily: 'Arial', fontSize: '14px' },
      },
    ];

    return {
      title: file.originalname.replace(/\.[^/.]+$/, ''),
      pages: mockPages,
    };
  }

  async validateDocument(file: Express.Multer.File): Promise<boolean> {
    // Basic validation
    if (!file || file.size === 0) {
      return false;
    }

    const extension = this.getFileExtension(file.originalname);
    return this.SUPPORTED_TYPES.includes(extension);
  }
}

export default new DocumentService();