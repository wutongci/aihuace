import { Router, Response, NextFunction } from 'express';
import multer from 'multer';
import { requireAuth, AuthRequest } from '../../middleware/auth.middleware';
import documentService from '../../services/document.service';

const router = Router();
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

router.use(requireAuth);

// Convert document to album
router.post('/convert', upload.single('file'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: {
          code: 'NO_FILE',
          message: 'No file provided',
        },
      });
    }

    const result = await documentService.convertDocument(
      req.userId!,
      req.file,
      req.body.templateId
    );

    res.status(201).json(result.album);
  } catch (error: any) {
    if (error.code === 'CONVERSION_FAILED') {
      return res.status(422).json({
        error: {
          code: error.code,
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
    if (error.message.includes('size')) {
      return res.status(400).json({
        error: {
          code: 'FILE_TOO_LARGE',
          message: error.message,
        },
      });
    }
    next(error);
  }
});

export default router;