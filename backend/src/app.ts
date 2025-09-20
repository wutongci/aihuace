import express, { Express, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';

// Load environment variables
dotenv.config();

// Import middleware
import corsMiddleware from './middleware/cors.middleware';
import { generalLimiter, authLimiter, uploadLimiter, aiLimiter } from './middleware/rate-limit.middleware';
import { cacheMiddleware } from './middleware/cache.middleware';
import { requestTiming, perfMonitor } from './utils/performance';
import { swaggerSpec } from './config/swagger';

// Import routers
import authRouter from './api/v1/auth.router';
import albumsRouter from './api/v1/albums.router';
import documentsRouter from './api/v1/documents.router';
import mediaRouter from './api/v1/media.router';
import aiRouter from './api/v1/ai.router';
import shareRouter from './api/v1/share.router';

const app: Express = express();

// Swagger documentation (before security middleware for public access)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'AI画册系统 API文档',
}));

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
}));
app.use(corsMiddleware);

// Performance monitoring
app.use(requestTiming());

// Body parsing middleware with limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Enhanced compression
app.use(compression({
  level: 6,
  threshold: 1024,
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
}));

// API routes with rate limiting and caching
app.use('/api/v1/auth', authLimiter.middleware(), authRouter);

// Apply caching to album GET requests
app.get('/api/v1/albums', generalLimiter.middleware(), cacheMiddleware(60000), albumsRouter);
app.get('/api/v1/albums/:id', generalLimiter.middleware(), cacheMiddleware(60000), albumsRouter);
app.use('/api/v1/albums', generalLimiter.middleware(), albumsRouter);

app.use('/api/v1/documents', uploadLimiter.middleware(), documentsRouter);

// Apply caching to media metadata
app.get('/api/v1/media/:id', uploadLimiter.middleware(), cacheMiddleware(300000), mediaRouter);
app.use('/api/v1/media', uploadLimiter.middleware(), mediaRouter);

app.use('/api/v1/ai', aiLimiter.middleware(), aiRouter);

// Apply caching to public share links
app.get('/api/v1/share/:code', generalLimiter.middleware(), cacheMiddleware(600000), shareRouter);
app.use('/api/v1/share', generalLimiter.middleware(), shareRouter);

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  });
});

// Performance metrics endpoint
app.get('/metrics', (_req: Request, res: Response) => {
  res.json({
    performance: perfMonitor.getSummary(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    cpu: process.cpuUsage(),
  });
});

// Error handling middleware
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);

  const status = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message,
      details: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    }
  });
});

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Resource not found',
    }
  });
});

export default app;