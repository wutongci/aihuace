// 移动端响应式工具库

// 设备类型检测
export const DeviceType = {
  isMobile: (): boolean => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  },

  isTablet: (): boolean => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth >= 768 && window.innerWidth < 1024;
  },

  isDesktop: (): boolean => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth >= 1024;
  },

  isTouch: (): boolean => {
    if (typeof window === 'undefined') return false;
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  },

  isIOS: (): boolean => {
    if (typeof navigator === 'undefined') return false;
    return /iPad|iPhone|iPod/.test(navigator.userAgent);
  },

  isAndroid: (): boolean => {
    if (typeof navigator === 'undefined') return false;
    return /Android/.test(navigator.userAgent);
  },

  isSafari: (): boolean => {
    if (typeof navigator === 'undefined') return false;
    return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  },
};

// 断点配置
export const breakpoints = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

// 响应式钩子
import { useState, useEffect } from 'react';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    setMatches(media.matches);

    const listener = (e: MediaQueryListEvent) => {
      setMatches(e.matches);
    };

    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [query]);

  return matches;
}

export function useBreakpoint() {
  const isMobile = useMediaQuery(`(max-width: ${breakpoints.sm - 1}px)`);
  const isTablet = useMediaQuery(`(min-width: ${breakpoints.sm}px) and (max-width: ${breakpoints.lg - 1}px)`);
  const isDesktop = useMediaQuery(`(min-width: ${breakpoints.lg}px)`);

  return {
    isMobile,
    isTablet,
    isDesktop,
    currentBreakpoint: isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop',
  };
}

// 视口尺寸钩子
export function useViewport() {
  const [viewport, setViewport] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });

  useEffect(() => {
    const handleResize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return viewport;
}

// 设备方向钩子
export function useOrientation() {
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');

  useEffect(() => {
    const updateOrientation = () => {
      setOrientation(
        window.innerHeight > window.innerWidth ? 'portrait' : 'landscape'
      );
    };

    updateOrientation();
    window.addEventListener('orientationchange', updateOrientation);
    window.addEventListener('resize', updateOrientation);

    return () => {
      window.removeEventListener('orientationchange', updateOrientation);
      window.removeEventListener('resize', updateOrientation);
    };
  }, []);

  return orientation;
}

// 触摸手势管理
export class TouchGestures {
  private element: HTMLElement;
  private startX = 0;
  private startY = 0;
  private endX = 0;
  private endY = 0;
  private startTime = 0;

  constructor(element: HTMLElement) {
    this.element = element;
  }

  // 启用滑动检测
  onSwipe(callback: (direction: 'left' | 'right' | 'up' | 'down') => void) {
    const minSwipeDistance = 50;
    const maxSwipeTime = 300;

    const handleTouchStart = (e: TouchEvent) => {
      this.startX = e.changedTouches[0].screenX;
      this.startY = e.changedTouches[0].screenY;
      this.startTime = Date.now();
    };

    const handleTouchEnd = (e: TouchEvent) => {
      this.endX = e.changedTouches[0].screenX;
      this.endY = e.changedTouches[0].screenY;

      const swipeTime = Date.now() - this.startTime;
      if (swipeTime > maxSwipeTime) return;

      const deltaX = this.endX - this.startX;
      const deltaY = this.endY - this.startY;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (Math.abs(deltaX) > minSwipeDistance) {
          callback(deltaX > 0 ? 'right' : 'left');
        }
      } else {
        if (Math.abs(deltaY) > minSwipeDistance) {
          callback(deltaY > 0 ? 'down' : 'up');
        }
      }
    };

    this.element.addEventListener('touchstart', handleTouchStart);
    this.element.addEventListener('touchend', handleTouchEnd);

    return () => {
      this.element.removeEventListener('touchstart', handleTouchStart);
      this.element.removeEventListener('touchend', handleTouchEnd);
    };
  }

  // 启用捏合缩放
  onPinch(callback: (scale: number) => void) {
    let initialDistance = 0;

    const getDistance = (touches: TouchList) => {
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        initialDistance = getDistance(e.touches);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && initialDistance > 0) {
        const currentDistance = getDistance(e.touches);
        const scale = currentDistance / initialDistance;
        callback(scale);
      }
    };

    this.element.addEventListener('touchstart', handleTouchStart);
    this.element.addEventListener('touchmove', handleTouchMove);

    return () => {
      this.element.removeEventListener('touchstart', handleTouchStart);
      this.element.removeEventListener('touchmove', handleTouchMove);
    };
  }
}

// 移动端优化的滚动
export function smoothScroll(
  element: HTMLElement,
  options: {
    behavior?: 'smooth' | 'auto';
    block?: 'start' | 'center' | 'end';
    inline?: 'start' | 'center' | 'end';
  } = {}
) {
  // iOS Safari 兼容性处理
  if (DeviceType.isIOS() && DeviceType.isSafari()) {
    const y = element.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo({ top: y, behavior: 'smooth' });
  } else {
    element.scrollIntoView({
      behavior: options.behavior || 'smooth',
      block: options.block || 'start',
      inline: options.inline || 'nearest',
    });
  }
}

// 安全区域适配（用于iPhone X等）
export function getSafeAreaInsets() {
  if (typeof window === 'undefined') {
    return { top: 0, right: 0, bottom: 0, left: 0 };
  }

  const computedStyle = getComputedStyle(document.documentElement);

  return {
    top: parseInt(computedStyle.getPropertyValue('--sat') || '0'),
    right: parseInt(computedStyle.getPropertyValue('--sar') || '0'),
    bottom: parseInt(computedStyle.getPropertyValue('--sab') || '0'),
    left: parseInt(computedStyle.getPropertyValue('--sal') || '0'),
  };
}

// 虚拟键盘处理
export class VirtualKeyboard {
  private callbacks: ((height: number) => void)[] = [];
  private keyboardHeight = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      this.setupListeners();
    }
  }

  private setupListeners() {
    // 监听视口变化来检测虚拟键盘
    let lastHeight = window.innerHeight;

    const checkKeyboard = () => {
      const currentHeight = window.innerHeight;
      const heightDiff = lastHeight - currentHeight;

      if (Math.abs(heightDiff) > 100) {
        // 可能是键盘弹出/收起
        this.keyboardHeight = heightDiff > 0 ? heightDiff : 0;
        this.notifyCallbacks();
      }

      lastHeight = currentHeight;
    };

    window.addEventListener('resize', checkKeyboard);

    // 监听输入框焦点
    document.addEventListener('focusin', (e) => {
      if (e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement) {
        setTimeout(checkKeyboard, 300); // 等待键盘动画
      }
    });

    document.addEventListener('focusout', () => {
      setTimeout(() => {
        this.keyboardHeight = 0;
        this.notifyCallbacks();
      }, 300);
    });
  }

  private notifyCallbacks() {
    this.callbacks.forEach(cb => cb(this.keyboardHeight));
  }

  onHeightChange(callback: (height: number) => void) {
    this.callbacks.push(callback);
    return () => {
      this.callbacks = this.callbacks.filter(cb => cb !== callback);
    };
  }

  getHeight() {
    return this.keyboardHeight;
  }
}

// 响应式图片加载
export function getResponsiveImageSrc(
  baseSrc: string,
  width: number,
  options: {
    quality?: number;
    format?: 'webp' | 'jpg' | 'png';
    dpr?: number;
  } = {}
) {
  const { quality = 85, format = 'webp', dpr = window.devicePixelRatio || 1 } = options;

  // 根据设备像素比调整宽度
  const adjustedWidth = Math.round(width * dpr);

  // 构建响应式图片URL（假设使用图片服务）
  const params = new URLSearchParams({
    w: adjustedWidth.toString(),
    q: quality.toString(),
    fm: format,
  });

  return `${baseSrc}?${params.toString()}`;
}

// 响应式网格布局计算
export function calculateGridColumns(
  containerWidth: number,
  itemMinWidth: number,
  gap: number = 16
): number {
  const availableWidth = containerWidth + gap;
  const itemWidth = itemMinWidth + gap;
  return Math.max(1, Math.floor(availableWidth / itemWidth));
}

// 移动端性能优化
export const MobileOptimizations = {
  // 禁用iOS橡皮筋效果
  disableBounceScroll(element: HTMLElement) {
    let startY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].pageY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const y = e.touches[0].pageY;
      const scrollTop = element.scrollTop;
      const isScrollingUp = y > startY && scrollTop === 0;
      const isScrollingDown =
        y < startY && scrollTop + element.clientHeight === element.scrollHeight;

      if (isScrollingUp || isScrollingDown) {
        e.preventDefault();
      }
    };

    element.addEventListener('touchstart', handleTouchStart, { passive: false });
    element.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
    };
  },

  // 优化点击延迟
  fastClick(element: HTMLElement, callback: () => void) {
    let startX = 0;
    let startY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;

      // 检查是否是点击（而不是滑动）
      if (Math.abs(endX - startX) < 10 && Math.abs(endY - startY) < 10) {
        e.preventDefault();
        callback();
      }
    };

    element.addEventListener('touchstart', handleTouchStart);
    element.addEventListener('touchend', handleTouchEnd);

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  },

  // 惰性加载图片
  lazyLoadImages(container: HTMLElement) {
    const images = container.querySelectorAll('img[data-src]');

    const imageObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement;
            img.src = img.dataset.src || '';
            img.removeAttribute('data-src');
            imageObserver.unobserve(img);
          }
        });
      },
      {
        rootMargin: '50px',
      }
    );

    images.forEach(img => imageObserver.observe(img));

    return () => {
      imageObserver.disconnect();
    };
  },
};