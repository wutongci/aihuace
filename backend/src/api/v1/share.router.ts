import { Router, Request, Response, NextFunction } from 'express';
import shareService from '../../services/share.service';

const router = Router();

// Get shared album (no auth required)
router.get('/:shortCode', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { password } = req.query;

    const share = await shareService.getShareByCode(
      req.params.shortCode,
      password as string
    );

    if (!share) {
      return res.status(404).json({
        error: {
          code: 'SHARE_NOT_FOUND',
          message: 'Share link not found',
        },
      });
    }

    // Return album data without sensitive info
    const { album } = share;
    const response = {
      id: album.id,
      title: album.title,
      description: album.description,
      coverImage: album.coverImage,
      pages: album.pages,
      viewCount: album.viewCount,
      createdAt: album.createdAt,
    };

    res.json(response);
  } catch (error: any) {
    if (error.statusCode === 401) {
      return res.status(401).json({
        error: {
          code: 'AUTHENTICATION_REQUIRED',
          message: error.message,
        },
      });
    }
    if (error.statusCode === 403) {
      return res.status(403).json({
        error: {
          code: 'ACCESS_DENIED',
          message: error.message,
        },
      });
    }
    if (error.message.includes('expired')) {
      return res.status(403).json({
        error: {
          code: 'SHARE_EXPIRED',
          message: error.message,
        },
      });
    }
    next(error);
  }
});

// Download shared album
router.get('/:shortCode/download', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const canDownload = await shareService.canDownload(req.params.shortCode);

    if (!canDownload) {
      return res.status(403).json({
        error: {
          code: 'DOWNLOAD_NOT_ALLOWED',
          message: 'Downloads are not allowed for this share',
        },
      });
    }

    // TODO: Implement actual download functionality
    // For now, return mock response
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="album.pdf"');
    res.send(Buffer.from('Mock PDF content'));
  } catch (error) {
    next(error);
  }
});

export default router;