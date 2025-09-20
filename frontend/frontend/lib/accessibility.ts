// 无障碍性工具库

// ARIA标签管理
export const ariaLabels = {
  // 导航
  navigation: {
    main: '主导航',
    breadcrumb: '面包屑导航',
    pagination: '分页导航',
    menu: '菜单',
    submenu: '子菜单',
  },

  // 按钮
  buttons: {
    close: '关闭',
    submit: '提交',
    cancel: '取消',
    delete: '删除',
    edit: '编辑',
    save: '保存',
    search: '搜索',
    filter: '筛选',
    sort: '排序',
    expand: '展开',
    collapse: '收起',
    menu: '打开菜单',
    more: '更多选项',
    back: '返回',
    next: '下一步',
    previous: '上一步',
  },

  // 表单
  forms: {
    required: '必填项',
    optional: '可选项',
    error: '错误',
    success: '成功',
    loading: '加载中',
    passwordToggle: '切换密码可见性',
    fileUpload: '选择文件上传',
  },

  // 状态
  status: {
    loading: '正在加载',
    error: '错误',
    success: '成功',
    warning: '警告',
    info: '信息',
    empty: '暂无数据',
  },

  // 媒体
  media: {
    image: '图片',
    video: '视频',
    audio: '音频',
    play: '播放',
    pause: '暂停',
    mute: '静音',
    unmute: '取消静音',
    fullscreen: '全屏',
    exitFullscreen: '退出全屏',
  },
};

// 键盘导航管理
export class KeyboardNavigation {
  private focusableElements: string =
    'a[href], button, input, textarea, select, details, [tabindex]:not([tabindex="-1"])';

  // 获取所有可聚焦元素
  getFocusableElements(container: HTMLElement): HTMLElement[] {
    return Array.from(container.querySelectorAll(this.focusableElements))
      .filter(el => !el.hasAttribute('disabled') && !el.getAttribute('aria-hidden'))
      as HTMLElement[];
  }

  // 陷阱焦点（用于模态框）
  trapFocus(container: HTMLElement) {
    const focusableElements = this.getFocusableElements(container);
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          lastFocusable?.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          firstFocusable?.focus();
          e.preventDefault();
        }
      }
    };

    container.addEventListener('keydown', handleKeyDown);

    // 返回清理函数
    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  }

  // 管理焦点环
  manageFocusRing(element: HTMLElement) {
    let hadKeyboardEvent = false;

    const onPointerDown = () => {
      hadKeyboardEvent = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        hadKeyboardEvent = true;
      }
    };

    const onFocus = () => {
      if (hadKeyboardEvent) {
        element.classList.add('focus-visible');
      }
    };

    const onBlur = () => {
      element.classList.remove('focus-visible');
    };

    element.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    element.addEventListener('focus', onFocus);
    element.addEventListener('blur', onBlur);

    return () => {
      element.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      element.removeEventListener('focus', onFocus);
      element.removeEventListener('blur', onBlur);
    };
  }
}

// 屏幕阅读器公告
export class ScreenReaderAnnouncer {
  private announcer: HTMLElement | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.createAnnouncer();
    }
  }

  private createAnnouncer() {
    this.announcer = document.createElement('div');
    this.announcer.setAttribute('aria-live', 'polite');
    this.announcer.setAttribute('aria-atomic', 'true');
    this.announcer.style.position = 'absolute';
    this.announcer.style.left = '-10000px';
    this.announcer.style.width = '1px';
    this.announcer.style.height = '1px';
    this.announcer.style.overflow = 'hidden';
    document.body.appendChild(this.announcer);
  }

  // 宣布消息
  announce(message: string, priority: 'polite' | 'assertive' = 'polite') {
    if (!this.announcer) return;

    this.announcer.setAttribute('aria-live', priority);
    this.announcer.textContent = message;

    // 清除消息以便下次使用
    setTimeout(() => {
      if (this.announcer) {
        this.announcer.textContent = '';
      }
    }, 1000);
  }

  // 销毁公告器
  destroy() {
    if (this.announcer) {
      this.announcer.remove();
      this.announcer = null;
    }
  }
}

// 颜色对比度检查
export function checkColorContrast(
  foreground: string,
  background: string
): { ratio: number; passes: { aa: boolean; aaa: boolean } } {
  const getLuminance = (color: string): number => {
    const rgb = color.match(/\d+/g);
    if (!rgb || rgb.length < 3) return 0;

    const [r, g, b] = rgb.map(c => {
      const sRGB = parseInt(c) / 255;
      return sRGB <= 0.03928
        ? sRGB / 12.92
        : Math.pow((sRGB + 0.055) / 1.055, 2.4);
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const l1 = getLuminance(foreground);
  const l2 = getLuminance(background);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

  return {
    ratio,
    passes: {
      aa: ratio >= 4.5, // WCAG AA标准
      aaa: ratio >= 7,  // WCAG AAA标准
    },
  };
}

// 响应式文字大小
export function getResponsiveFontSize(basePx: number): string {
  const baseRem = basePx / 16;
  const minSize = baseRem * 0.875;
  const maxSize = baseRem * 1.125;

  return `clamp(${minSize}rem, ${baseRem}rem + 0.5vw, ${maxSize}rem)`;
}

// 用户偏好设置
export class UserPreferences {
  private preferences = {
    reducedMotion: false,
    highContrast: false,
    fontSize: 'normal' as 'small' | 'normal' | 'large' | 'x-large',
    colorScheme: 'light' as 'light' | 'dark' | 'auto',
  };

  constructor() {
    if (typeof window !== 'undefined') {
      this.detectSystemPreferences();
      this.loadSavedPreferences();
    }
  }

  // 检测系统偏好
  private detectSystemPreferences() {
    // 检测减少动画偏好
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.preferences.reducedMotion = mediaQuery.matches;

    mediaQuery.addEventListener('change', (e) => {
      this.preferences.reducedMotion = e.matches;
      this.applyPreferences();
    });

    // 检测高对比度模式
    const contrastQuery = window.matchMedia('(prefers-contrast: high)');
    this.preferences.highContrast = contrastQuery.matches;

    contrastQuery.addEventListener('change', (e) => {
      this.preferences.highContrast = e.matches;
      this.applyPreferences();
    });

    // 检测颜色方案偏好
    const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    if (this.preferences.colorScheme === 'auto') {
      document.documentElement.setAttribute(
        'data-theme',
        colorSchemeQuery.matches ? 'dark' : 'light'
      );
    }
  }

  // 加载保存的偏好设置
  private loadSavedPreferences() {
    const saved = localStorage.getItem('a11y-preferences');
    if (saved) {
      Object.assign(this.preferences, JSON.parse(saved));
      this.applyPreferences();
    }
  }

  // 保存偏好设置
  savePreferences() {
    localStorage.setItem('a11y-preferences', JSON.stringify(this.preferences));
  }

  // 应用偏好设置
  applyPreferences() {
    const root = document.documentElement;

    // 减少动画
    if (this.preferences.reducedMotion) {
      root.style.setProperty('--animation-duration', '0.01ms');
      root.style.setProperty('--transition-duration', '0.01ms');
    } else {
      root.style.removeProperty('--animation-duration');
      root.style.removeProperty('--transition-duration');
    }

    // 高对比度
    root.setAttribute('data-high-contrast', this.preferences.highContrast.toString());

    // 字体大小
    const fontSizeMap = {
      small: '14px',
      normal: '16px',
      large: '18px',
      'x-large': '20px',
    };
    root.style.fontSize = fontSizeMap[this.preferences.fontSize];

    // 颜色方案
    if (this.preferences.colorScheme !== 'auto') {
      root.setAttribute('data-theme', this.preferences.colorScheme);
    }
  }

  // 获取当前偏好
  getPreferences() {
    return { ...this.preferences };
  }

  // 更新偏好
  updatePreference<K extends keyof typeof this.preferences>(
    key: K,
    value: typeof this.preferences[K]
  ) {
    this.preferences[key] = value;
    this.applyPreferences();
    this.savePreferences();
  }
}

// 无障碍性验证工具
export function validateAccessibility(element: HTMLElement): string[] {
  const issues: string[] = [];

  // 检查图片alt属性
  const images = element.querySelectorAll('img');
  images.forEach(img => {
    if (!img.getAttribute('alt')) {
      issues.push(`图片缺少alt属性: ${img.src}`);
    }
  });

  // 检查表单标签
  const inputs = element.querySelectorAll('input, textarea, select');
  inputs.forEach(input => {
    const id = input.getAttribute('id');
    if (id) {
      const label = element.querySelector(`label[for="${id}"]`);
      if (!label && !input.getAttribute('aria-label')) {
        issues.push(`表单元素缺少标签: ${id}`);
      }
    }
  });

  // 检查标题层级
  const headings = element.querySelectorAll('h1, h2, h3, h4, h5, h6');
  let lastLevel = 0;
  headings.forEach(heading => {
    const level = parseInt(heading.tagName.charAt(1));
    if (level - lastLevel > 1) {
      issues.push(`标题层级跳跃: ${heading.tagName} 在 H${lastLevel} 之后`);
    }
    lastLevel = level;
  });

  // 检查链接文本
  const links = element.querySelectorAll('a');
  links.forEach(link => {
    const text = link.textContent?.trim();
    if (!text || text === 'click here' || text === '点击这里') {
      issues.push(`链接文本不明确: ${link.href}`);
    }
  });

  // 检查ARIA属性
  const ariaElements = element.querySelectorAll('[role]');
  ariaElements.forEach(el => {
    const role = el.getAttribute('role');
    if (role === 'button' && !el.getAttribute('tabindex')) {
      issues.push('按钮角色元素缺少tabindex');
    }
  });

  return issues;
}