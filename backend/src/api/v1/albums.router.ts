import { Router, Response, NextFunction } from 'express';
import { requireAuth, AuthRequest } from '../../middleware/auth.middleware';
import albumService from '../../services/album.service';
import { AlbumStatus } from '@prisma/client';

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Get user's albums
router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const status = req.query.status as AlbumStatus;

    // Validate status if provided
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) {
      return res.status(400).json({
        error: {
          code: 'INVALID_STATUS',
          message: 'Invalid status parameter',
        },
      });
    }

    const result = await albumService.getUserAlbums(req.userId!, {
      page,
      limit,
      status,
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Create album
router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { title, description, templateId, settings } = req.body;

    if (!title) {
      return res.status(400).json({
        error: {
          code: 'MISSING_TITLE',
          message: 'Album title is required',
        },
      });
    }

    const album = await albumService.createAlbum(req.userId!, {
      title,
      description,
      templateId,
      settings,
    });

    res.status(201).json(album);
  } catch (error: any) {
    if (error.message.includes('title')) {
      return res.status(400).json({
        error: {
          code: 'INVALID_TITLE',
          message: error.message,
        },
      });
    }
    next(error);
  }
});

// Get album by ID
router.get('/:albumId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const album = await albumService.getAlbumById(req.params.albumId, req.userId);

    if (!album) {
      return res.status(404).json({
        error: {
          code: 'ALBUM_NOT_FOUND',
          message: 'Album not found',
        },
      });
    }

    res.json(album);
  } catch (error) {
    next(error);
  }
});

// Update album
router.put('/:albumId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { title, description, coverImage, settings, status } = req.body;

    const album = await albumService.updateAlbum(
      req.params.albumId,
      req.userId!,
      { title, description, coverImage, settings, status }
    );

    res.json(album);
  } catch (error: any) {
    if (error.message === 'Album not found') {
      return res.status(404).json({
        error: {
          code: 'ALBUM_NOT_FOUND',
          message: error.message,
        },
      });
    }
    if (error.message === 'Unauthorized') {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to update this album',
        },
      });
    }
    if (error.message.includes('title')) {
      return res.status(400).json({
        error: {
          code: 'INVALID_TITLE',
          message: error.message,
        },
      });
    }
    next(error);
  }
});

// Delete album
router.delete('/:albumId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await albumService.deleteAlbum(req.params.albumId, req.userId!);
    res.status(204).send();
  } catch (error: any) {
    if (error.message === 'Album not found') {
      return res.status(404).json({
        error: {
          code: 'ALBUM_NOT_FOUND',
          message: error.message,
        },
      });
    }
    if (error.message === 'Unauthorized') {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to delete this album',
        },
      });
    }
    next(error);
  }
});

// Get album pages
router.get('/:albumId/pages', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const pages = await albumService.getAlbumPages(req.params.albumId);
    res.json({ items: pages, total: pages.length });
  } catch (error) {
    next(error);
  }
});

// Create page
router.post('/:albumId/pages', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { title, content, layout, styles, orderIndex } = req.body;

    const page = await albumService.createPage(
      req.params.albumId,
      req.userId!,
      { title, content, layout, styles, orderIndex: orderIndex || 0 }
    );

    res.status(201).json(page);
  } catch (error: any) {
    if (error.message === 'Album not found') {
      return res.status(404).json({
        error: {
          code: 'ALBUM_NOT_FOUND',
          message: error.message,
        },
      });
    }
    if (error.message === 'Unauthorized') {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to add pages to this album',
        },
      });
    }
    next(error);
  }
});

// Update page
router.put('/pages/:pageId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { title, content, layout, styles, orderIndex } = req.body;

    const page = await albumService.updatePage(
      req.params.pageId,
      req.userId!,
      { title, content, layout, styles, orderIndex }
    );

    res.json(page);
  } catch (error: any) {
    if (error.message === 'Page not found') {
      return res.status(404).json({
        error: {
          code: 'PAGE_NOT_FOUND',
          message: error.message,
        },
      });
    }
    if (error.message === 'Unauthorized') {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to update this page',
        },
      });
    }
    next(error);
  }
});

// Delete page
router.delete('/pages/:pageId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await albumService.deletePage(req.params.pageId, req.userId!);
    res.status(204).send();
  } catch (error: any) {
    if (error.message === 'Page not found') {
      return res.status(404).json({
        error: {
          code: 'PAGE_NOT_FOUND',
          message: error.message,
        },
      });
    }
    if (error.message === 'Unauthorized') {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to delete this page',
        },
      });
    }
    next(error);
  }
});

// Create share link
router.post('/:albumId/share', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const shareService = require('../../services/share.service').default;
    const { password, expiry, maxViews, allowDownload } = req.body;

    const share = await shareService.createShare(
      req.params.albumId,
      req.userId!,
      {
        password,
        expiry: expiry ? new Date(expiry) : undefined,
        maxViews,
        allowDownload,
      }
    );

    res.status(201).json(share);
  } catch (error: any) {
    if (error.message === 'Album not found') {
      return res.status(404).json({
        error: {
          code: 'ALBUM_NOT_FOUND',
          message: error.message,
        },
      });
    }
    if (error.message === 'Unauthorized') {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to share this album',
        },
      });
    }
    next(error);
  }
});

// Get album shares
router.get('/:albumId/shares', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const shareService = require('../../services/share.service').default;
    const shares = await shareService.getAlbumShares(req.params.albumId, req.userId!);
    res.json(shares);
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission to view shares for this album',
        },
      });
    }
    next(error);
  }
});

export default router;