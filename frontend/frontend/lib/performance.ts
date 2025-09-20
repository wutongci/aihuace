// Performance optimization utilities for Next.js

// Image optimization config
export const imageOptimization = {
  // Default image sizes for responsive images
  deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],

  // Image formats
  formats: ['image/webp', 'image/avif'],

  // Lazy loading distance threshold
  lazyBoundary: '200px',

  // Image quality
  quality: 85,
};

// Debounce function for search and input handlers
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };

    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Throttle function for scroll and resize handlers
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  let lastArgs: Parameters<T> | null = null;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
        if (lastArgs) {
          func.apply(this, lastArgs);
          lastArgs = null;
        }
      }, limit);
    } else {
      lastArgs = args;
    }
  };
}

// Intersection Observer for lazy loading
export function lazyLoad(
  elements: NodeListOf<HTMLElement>,
  callback: (element: HTMLElement) => void,
  options?: IntersectionObserverInit
) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        callback(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      }
    });
  }, options || {
    root: null,
    rootMargin: '200px',
    threshold: 0.01,
  });

  elements.forEach((element) => observer.observe(element));

  return observer;
}

// Request deduplication
class RequestCache {
  private cache: Map<string, Promise<any>> = new Map();
  private ttl: number = 5000; // 5 seconds default

  async dedupe<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = this.ttl
  ): Promise<T> {
    // Return existing promise if in flight
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    // Create new request
    const promise = fetcher();
    this.cache.set(key, promise);

    // Clean up after TTL
    setTimeout(() => {
      this.cache.delete(key);
    }, ttl);

    // Clean up on error
    promise.catch(() => {
      this.cache.delete(key);
    });

    return promise;
  }

  clear(pattern?: string) {
    if (pattern) {
      const regex = new RegExp(pattern);
      for (const key of this.cache.keys()) {
        if (regex.test(key)) {
          this.cache.delete(key);
        }
      }
    } else {
      this.cache.clear();
    }
  }
}

export const requestCache = new RequestCache();

// Performance monitoring
export class PerformanceTracker {
  private marks: Map<string, number> = new Map();

  start(name: string): void {
    this.marks.set(name, performance.now());
  }

  end(name: string): number {
    const start = this.marks.get(name);
    if (!start) return 0;

    const duration = performance.now() - start;
    this.marks.delete(name);

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${name}: ${duration.toFixed(2)}ms`);
    }

    // Send to analytics in production
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'timing_complete', {
        name,
        value: Math.round(duration),
      });
    }

    return duration;
  }
}

export const perfTracker = new PerformanceTracker();

// Virtual list for large datasets
export class VirtualList<T> {
  private items: T[];
  private itemHeight: number;
  private containerHeight: number;
  private scrollTop: number = 0;
  private overscan: number = 3;

  constructor(
    items: T[],
    itemHeight: number,
    containerHeight: number
  ) {
    this.items = items;
    this.itemHeight = itemHeight;
    this.containerHeight = containerHeight;
  }

  getVisibleItems(): {
    items: T[];
    startIndex: number;
    endIndex: number;
    offsetY: number;
  } {
    const startIndex = Math.max(
      0,
      Math.floor(this.scrollTop / this.itemHeight) - this.overscan
    );
    const endIndex = Math.min(
      this.items.length - 1,
      Math.ceil((this.scrollTop + this.containerHeight) / this.itemHeight) +
        this.overscan
    );

    return {
      items: this.items.slice(startIndex, endIndex + 1),
      startIndex,
      endIndex,
      offsetY: startIndex * this.itemHeight,
    };
  }

  setScrollTop(scrollTop: number): void {
    this.scrollTop = scrollTop;
  }

  getTotalHeight(): number {
    return this.items.length * this.itemHeight;
  }
}

// Web Vitals tracking
export function trackWebVitals() {
  if (typeof window === 'undefined') return;

  // First Contentful Paint (FCP)
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.name === 'first-contentful-paint') {
        console.log('FCP:', entry.startTime);
        // Send to analytics
      }
    }
  });

  observer.observe({ entryTypes: ['paint'] });

  // Largest Contentful Paint (LCP)
  const lcpObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const lastEntry = entries[entries.length - 1];
    console.log('LCP:', lastEntry.startTime);
    // Send to analytics
  });

  lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

  // First Input Delay (FID)
  const fidObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const delay = entry.processingStart - entry.startTime;
      console.log('FID:', delay);
      // Send to analytics
    }
  });

  fidObserver.observe({ entryTypes: ['first-input'] });

  // Cumulative Layout Shift (CLS)
  let clsValue = 0;
  const clsObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!(entry as any).hadRecentInput) {
        clsValue += (entry as any).value;
      }
    }
    console.log('CLS:', clsValue);
    // Send to analytics
  });

  clsObserver.observe({ entryTypes: ['layout-shift'] });
}

// Preload critical resources
export function preloadResources(resources: string[]) {
  if (typeof window === 'undefined') return;

  resources.forEach((href) => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = href;

    // Determine resource type
    if (href.endsWith('.css')) {
      link.as = 'style';
    } else if (href.endsWith('.js')) {
      link.as = 'script';
    } else if (href.match(/\.(jpg|jpeg|png|webp|avif)$/i)) {
      link.as = 'image';
    } else if (href.match(/\.(woff|woff2|ttf|otf)$/i)) {
      link.as = 'font';
      link.crossOrigin = 'anonymous';
    }

    document.head.appendChild(link);
  });
}

declare global {
  interface Window {
    gtag: Function;
  }
}