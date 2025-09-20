import { Router, Response, NextFunction } from 'express';
import multer from 'multer';
import { requireAuth, AuthRequest } from '../../middleware/auth.middleware';
import mediaService from '../../services/media.service';

const router = Router();
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB
});

router.use(requireAuth);

// Upload file
router.post('/upload', upload.single('file'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: {
          code: 'NO_FILE',
          message: 'No file provided',
        },
      });
    }

    const mediaFile = await mediaService.uploadFile(req.userId!, req.file);

    // Convert BigInt to number for JSON serialization
    const response = {
      ...mediaFile,
      fileSize: Number(mediaFile.fileSize),
      url: `/uploads/${mediaFile.id}`,
    };

    res.status(201).json(response);
  } catch (error: any) {
    if (error.statusCode === 413) {
      return res.status(413).json({
        error: {
          code: 'FILE_TOO_LARGE',
          message: error.message,
        },
      });
    }
    if (error.message.includes('file type')) {
      return res.status(400).json({
        error: {
          code: 'INVALID_FILE_TYPE',
          message: error.message,
        },
      });
    }
    if (error.message.includes('Storage limit')) {
      return res.status(400).json({
        error: {
          code: 'STORAGE_LIMIT_EXCEEDED',
          message: error.message,
        },
      });
    }
    next(error);
  }
});

// Get user's files
router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await mediaService.getUserFiles(req.userId!);

    // Convert BigInt to number for JSON serialization
    const items = result.items.map(item => ({
      ...item,
      fileSize: Number(item.fileSize),
    }));

    res.json({ items, total: result.total });
  } catch (error) {
    next(error);
  }
});

// Delete file
router.delete('/:fileId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await mediaService.deleteFile(req.params.fileId, req.userId!);
    res.status(204).send();
  } catch (error: any) {
    if (error.message === 'File not found') {
      return res.status(404).json({
        error: {
          code: 'FILE_NOT_FOUND',
          message: error.message,
        },
      });
    }
    if (error.message === 'Unauthorized') {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to delete this file',
        },
      });
    }
    next(error);
  }
});

export default router;