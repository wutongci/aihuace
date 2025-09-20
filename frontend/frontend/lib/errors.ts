// 前端错误处理系统

export enum ErrorType {
  NETWORK = 'NETWORK',
  VALIDATION = 'VALIDATION',
  AUTH = 'AUTH',
  PERMISSION = 'PERMISSION',
  NOT_FOUND = 'NOT_FOUND',
  SERVER = 'SERVER',
  CLIENT = 'CLIENT',
  UNKNOWN = 'UNKNOWN',
}

export interface AppError {
  type: ErrorType;
  message: string;
  code?: string;
  details?: any;
  timestamp: Date;
  requestId?: string;
}

export class ErrorHandler {
  private static instance: ErrorHandler;
  private errorListeners: ((error: AppError) => void)[] = [];
  private errorQueue: AppError[] = [];
  private maxQueueSize = 50;

  private constructor() {
    this.setupGlobalHandlers();
  }

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  // 设置全局错误处理
  private setupGlobalHandlers() {
    if (typeof window !== 'undefined') {
      // 捕获未处理的Promise拒绝
      window.addEventListener('unhandledrejection', (event) => {
        this.handleError({
          type: ErrorType.UNKNOWN,
          message: event.reason?.message || '未处理的Promise错误',
          details: event.reason,
          timestamp: new Date(),
        });
        event.preventDefault();
      });

      // 捕获JavaScript错误
      window.addEventListener('error', (event) => {
        this.handleError({
          type: ErrorType.CLIENT,
          message: event.error?.message || event.message,
          details: {
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
          },
          timestamp: new Date(),
        });
      });
    }
  }

  // 处理错误
  handleError(error: AppError) {
    // 添加到错误队列
    this.errorQueue.push(error);
    if (this.errorQueue.length > this.maxQueueSize) {
      this.errorQueue.shift();
    }

    // 通知所有监听器
    this.errorListeners.forEach(listener => listener(error));

    // 记录错误
    this.logError(error);

    // 在生产环境发送错误报告
    if (process.env.NODE_ENV === 'production') {
      this.reportError(error);
    }
  }

  // 记录错误
  private logError(error: AppError) {
    const logLevel = this.getLogLevel(error.type);
    const logMessage = `[${error.type}] ${error.message}`;

    switch (logLevel) {
      case 'error':
        console.error(logMessage, error);
        break;
      case 'warn':
        console.warn(logMessage, error);
        break;
      default:
        console.log(logMessage, error);
    }
  }

  // 获取日志级别
  private getLogLevel(type: ErrorType): 'error' | 'warn' | 'info' {
    switch (type) {
      case ErrorType.SERVER:
      case ErrorType.UNKNOWN:
        return 'error';
      case ErrorType.NETWORK:
      case ErrorType.AUTH:
        return 'warn';
      default:
        return 'info';
    }
  }

  // 发送错误报告
  private async reportError(error: AppError) {
    try {
      // 发送到错误追踪服务
      await fetch('/api/v1/errors/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...error,
          userAgent: navigator.userAgent,
          url: window.location.href,
          timestamp: error.timestamp.toISOString(),
        }),
      });
    } catch (err) {
      console.error('发送错误报告失败:', err);
    }
  }

  // 添加错误监听器
  addListener(listener: (error: AppError) => void) {
    this.errorListeners.push(listener);
  }

  // 移除错误监听器
  removeListener(listener: (error: AppError) => void) {
    this.errorListeners = this.errorListeners.filter(l => l !== listener);
  }

  // 获取错误历史
  getErrorHistory(): AppError[] {
    return [...this.errorQueue];
  }

  // 清除错误历史
  clearHistory() {
    this.errorQueue = [];
  }
}

// 错误处理工具函数
export function parseApiError(response: any): AppError {
  if (response.error) {
    return {
      type: getErrorType(response.error.code),
      message: response.error.message,
      code: response.error.code,
      details: response.error.details,
      timestamp: new Date(response.error.timestamp || Date.now()),
    };
  }

  return {
    type: ErrorType.UNKNOWN,
    message: '未知错误',
    details: response,
    timestamp: new Date(),
  };
}

function getErrorType(code?: string): ErrorType {
  if (!code) return ErrorType.UNKNOWN;

  if (code.startsWith('AUTH_')) return ErrorType.AUTH;
  if (code.startsWith('VAL_')) return ErrorType.VALIDATION;
  if (code.startsWith('BIZ_')) {
    if (code === 'BIZ_001') return ErrorType.NOT_FOUND;
    if (code === 'BIZ_003' || code === 'BIZ_005') return ErrorType.PERMISSION;
  }
  if (code.startsWith('SYS_')) return ErrorType.SERVER;

  return ErrorType.UNKNOWN;
}

// React错误边界组件
import React, { Component, ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error?: Error) => ReactNode;
  onError?: (error: Error, errorInfo: any) => void;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    // 记录错误
    ErrorHandler.getInstance().handleError({
      type: ErrorType.CLIENT,
      message: error.message,
      details: {
        stack: error.stack,
        componentStack: errorInfo.componentStack,
      },
      timestamp: new Date(),
    });

    // 调用错误处理回调
    this.props.onError?.(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error);
      }

      return (
        <div className="error-boundary-fallback p-8 text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            出错了
          </h2>
          <p className="text-gray-600 mb-4">
            页面遇到了一些问题，请刷新重试
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            刷新页面
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// 自定义错误类
export class NetworkError extends Error {
  constructor(message: string, public status?: number, public response?: any) {
    super(message);
    this.name = 'NetworkError';
  }
}

export class ValidationError extends Error {
  constructor(message: string, public fields?: Record<string, string>) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class AuthError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'AuthError';
  }
}

// API请求错误处理
export async function handleApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
      throw new AuthError(data.error?.message || '认证失败', data.error?.code);
    }

    if (response.status === 400) {
      throw new ValidationError(data.error?.message || '验证失败', data.error?.details);
    }

    if (response.status >= 500) {
      throw new NetworkError('服务器错误', response.status, data);
    }

    throw new NetworkError(data.error?.message || '请求失败', response.status, data);
  }

  return response.json();
}

// 用户友好的错误消息
export function getUserFriendlyMessage(error: any): string {
  if (error instanceof NetworkError) {
    if (error.status === 0) {
      return '网络连接失败，请检查您的网络';
    }
    if (error.status === 404) {
      return '请求的资源不存在';
    }
    if (error.status === 429) {
      return '请求过于频繁，请稍后再试';
    }
    if (error.status >= 500) {
      return '服务器暂时不可用，请稍后重试';
    }
  }

  if (error instanceof ValidationError) {
    return error.message || '输入数据有误，请检查后重试';
  }

  if (error instanceof AuthError) {
    return error.message || '请重新登录';
  }

  if (error.message) {
    return error.message;
  }

  return '操作失败，请重试';
}

// 错误重试机制
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    initialDelay?: number;
    maxDelay?: number;
    factor?: number;
    shouldRetry?: (error: any) => boolean;
  } = {}
): Promise<T> {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    factor = 2,
    shouldRetry = (error) => error instanceof NetworkError,
  } = options;

  let delay = initialDelay;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1 || !shouldRetry(error)) {
        throw error;
      }

      await new Promise(resolve => setTimeout(resolve, delay));
      delay = Math.min(delay * factor, maxDelay);
    }
  }

  throw new Error('重试次数已达上限');
}