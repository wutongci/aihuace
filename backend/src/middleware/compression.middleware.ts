import compression from 'compression';
import { Request, Response } from 'express';

// Configure compression middleware
export const compressionMiddleware = compression({
  // Enable compression for responses > 1KB
  threshold: 1024,

  // Compression level (0-9, where 9 is best compression)
  level: 6,

  // Custom filter function
  filter: (req: Request, res: Response): boolean => {
    // Don't compress responses with no-transform cache-control
    if (res.getHeader('Cache-Control')?.toString().includes('no-transform')) {
      return false;
    }

    // Fallback to standard compression filter
    return compression.filter(req, res);
  },

  // Memory level (1-9, where 9 uses maximum memory)
  memLevel: 8,

  // Strategy for compression
  strategy: 0, // Default strategy

  // Window bits for compression
  windowBits: 15,

  // Chunk size for compression
  chunkSize: 16 * 1024
});