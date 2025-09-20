import { performance } from 'perf_hooks';

interface PerformanceMetric {
  name: string;
  duration: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private marks: Map<string, number> = new Map();
  private slowQueryThreshold: number = 100; // ms

  // Start timing an operation
  mark(name: string): void {
    this.marks.set(name, performance.now());
  }

  // End timing and record metric
  measure(name: string, metadata?: Record<string, any>): number {
    const startTime = this.marks.get(name);
    if (!startTime) {
      console.warn(`No start mark found for ${name}`);
      return 0;
    }

    const duration = performance.now() - startTime;

    this.metrics.push({
      name,
      duration,
      timestamp: Date.now(),
      metadata
    });

    // Clean up mark
    this.marks.delete(name);

    // Log slow operations
    if (duration > this.slowQueryThreshold) {
      console.warn(`Slow operation detected: ${name} took ${duration.toFixed(2)}ms`, metadata);
    }

    return duration;
  }

  // Get metrics summary
  getSummary(): Record<string, any> {
    const summary: Record<string, any> = {};

    // Group metrics by name
    const grouped = this.metrics.reduce((acc, metric) => {
      if (!acc[metric.name]) {
        acc[metric.name] = [];
      }
      acc[metric.name].push(metric.duration);
      return acc;
    }, {} as Record<string, number[]>);

    // Calculate statistics for each operation
    Object.entries(grouped).forEach(([name, durations]) => {
      const sorted = durations.sort((a, b) => a - b);
      const sum = sorted.reduce((a, b) => a + b, 0);

      summary[name] = {
        count: sorted.length,
        min: sorted[0],
        max: sorted[sorted.length - 1],
        avg: sum / sorted.length,
        median: sorted[Math.floor(sorted.length / 2)],
        p95: sorted[Math.floor(sorted.length * 0.95)],
        p99: sorted[Math.floor(sorted.length * 0.99)]
      };
    });

    return summary;
  }

  // Clear all metrics
  clear(): void {
    this.metrics = [];
    this.marks.clear();
  }

  // Get recent metrics
  getRecent(limit: number = 100): PerformanceMetric[] {
    return this.metrics.slice(-limit);
  }
}

// Create singleton instance
export const perfMonitor = new PerformanceMonitor();

// Decorator for monitoring async functions
export function monitor(name?: string) {
  return function(
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;
    const metricName = name || `${target.constructor.name}.${propertyKey}`;

    descriptor.value = async function(...args: any[]) {
      perfMonitor.mark(metricName);
      try {
        const result = await originalMethod.apply(this, args);
        perfMonitor.measure(metricName);
        return result;
      } catch (error) {
        perfMonitor.measure(metricName, { error: true });
        throw error;
      }
    };

    return descriptor;
  };
}

// Database query optimizer
export class QueryOptimizer {
  // Analyze and optimize Prisma query options
  static optimizeQuery(options: any): any {
    const optimized = { ...options };

    // Add pagination if not present
    if (!optimized.take && !optimized.skip) {
      optimized.take = 50; // Default page size
    }

    // Optimize includes
    if (optimized.include) {
      Object.keys(optimized.include).forEach(key => {
        // Convert boolean includes to selective includes
        if (optimized.include[key] === true) {
          optimized.include[key] = {
            select: {
              id: true,
              // Add only necessary fields
            }
          };
        }
      });
    }

    return optimized;
  }

  // Batch database operations
  static batchOperations<T>(
    items: T[],
    batchSize: number = 100
  ): T[][] {
    const batches: T[][] = [];

    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }

    return batches;
  }
}

// Request timing middleware
export function requestTiming() {
  return (req: any, res: any, next: any) => {
    const start = performance.now();

    res.on('finish', () => {
      const duration = performance.now() - start;
      const path = req.route?.path || req.path;

      perfMonitor.metrics.push({
        name: `${req.method} ${path}`,
        duration,
        timestamp: Date.now(),
        metadata: {
          status: res.statusCode,
          method: req.method,
          path
        }
      });

      // Set response time header
      res.set('X-Response-Time', `${duration.toFixed(2)}ms`);
    });

    next();
  };
}