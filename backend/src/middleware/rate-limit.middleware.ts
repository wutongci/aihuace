import { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

class RateLimiter {
  private store: RateLimitStore = {};
  private windowMs: number;
  private maxRequests: number;

  constructor(options: { windowMs?: number; max?: number } = {}) {
    this.windowMs = options.windowMs || 15 * 60 * 1000; // 15 minutes
    this.maxRequests = options.max || 100;
  }

  middleware() {
    return (req: Request, res: Response, next: NextFunction) => {
      const identifier = this.getIdentifier(req);
      const now = Date.now();

      // Clean up expired entries
      this.cleanup(now);

      // Get or create rate limit entry
      if (!this.store[identifier]) {
        this.store[identifier] = {
          count: 0,
          resetTime: now + this.windowMs,
        };
      }

      const limit = this.store[identifier];

      // Check if window has expired
      if (now > limit.resetTime) {
        limit.count = 0;
        limit.resetTime = now + this.windowMs;
      }

      // Increment counter
      limit.count++;

      // Set rate limit headers
      res.setHeader('X-RateLimit-Limit', this.maxRequests);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, this.maxRequests - limit.count));
      res.setHeader('X-RateLimit-Reset', new Date(limit.resetTime).toISOString());

      // Check if limit exceeded
      if (limit.count > this.maxRequests) {
        res.status(429).json({
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Too many requests, please try again later',
          },
        });
        return;
      }

      next();
    };
  }

  private getIdentifier(req: Request): string {
    // Use IP address as identifier
    const forwarded = req.headers['x-forwarded-for'] as string;
    const ip = forwarded ? forwarded.split(',')[0] : req.socket.remoteAddress;
    return ip || 'unknown';
  }

  private cleanup(now: number) {
    // Remove expired entries
    Object.keys(this.store).forEach((key) => {
      if (this.store[key].resetTime < now - this.windowMs) {
        delete this.store[key];
      }
    });
  }
}

// Create different rate limiters for different endpoints
export const generalLimiter = new RateLimiter({ windowMs: 15 * 60 * 1000, max: 100 });
export const authLimiter = new RateLimiter({ windowMs: 15 * 60 * 1000, max: 5 });
export const uploadLimiter = new RateLimiter({ windowMs: 15 * 60 * 1000, max: 20 });
export const aiLimiter = new RateLimiter({ windowMs: 15 * 60 * 1000, max: 10 });