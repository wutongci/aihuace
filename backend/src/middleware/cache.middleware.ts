import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

interface CacheEntry {
  data: any;
  timestamp: number;
  etag: string;
}

class MemoryCache {
  private cache: Map<string, CacheEntry> = new Map();
  private maxSize: number = 100; // Maximum cache entries
  private ttl: number = 60000; // 1 minute default TTL

  constructor(maxSize: number = 100, ttl: number = 60000) {
    this.maxSize = maxSize;
    this.ttl = ttl;
  }

  get(key: string): CacheEntry | null {
    const entry = this.cache.get(key);

    if (!entry) return null;

    // Check if entry has expired
    if (Date.now() - entry.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry;
  }

  set(key: string, data: any): string {
    // Implement LRU eviction if cache is full
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    const etag = crypto
      .createHash('md5')
      .update(JSON.stringify(data))
      .digest('hex');

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      etag
    });

    return etag;
  }

  delete(pattern: string): void {
    // Delete entries matching pattern
    const regex = new RegExp(pattern);
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  clear(): void {
    this.cache.clear();
  }
}

// Create cache instance
const cache = new MemoryCache();

// Cache middleware factory
export function cacheMiddleware(
  ttl: number = 60000,
  keyGenerator?: (req: Request) => string
) {
  return (req: Request, res: Response, next: NextFunction) => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Generate cache key
    const cacheKey = keyGenerator
      ? keyGenerator(req)
      : `${req.originalUrl || req.url}`;

    // Check if client has cached version
    const clientEtag = req.headers['if-none-match'];

    // Try to get from cache
    const cached = cache.get(cacheKey);

    if (cached) {
      // Check ETag match
      if (clientEtag === cached.etag) {
        return res.status(304).end(); // Not Modified
      }

      // Send cached response
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('ETag', cached.etag);
      res.setHeader('Cache-Control', `public, max-age=${Math.floor(ttl / 1000)}`);
      return res.json(cached.data);
    }

    // Store original send method
    const originalSend = res.json;

    // Override json method to cache response
    res.json = function(data: any) {
      // Cache successful responses only
      if (res.statusCode === 200) {
        const etag = cache.set(cacheKey, data);
        res.setHeader('ETag', etag);
        res.setHeader('Cache-Control', `public, max-age=${Math.floor(ttl / 1000)}`);
      }

      res.setHeader('X-Cache', 'MISS');
      return originalSend.call(this, data);
    };

    next();
  };
}

// Cache invalidation middleware
export function invalidateCache(patterns: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    // Invalidate cache for specified patterns after successful mutation
    const originalSend = res.json;

    res.json = function(data: any) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        patterns.forEach(pattern => cache.delete(pattern));
      }
      return originalSend.call(this, data);
    };

    next();
  };
}

// Manual cache management
export const cacheManager = {
  invalidate: (pattern: string) => cache.delete(pattern),
  clear: () => cache.clear()
};