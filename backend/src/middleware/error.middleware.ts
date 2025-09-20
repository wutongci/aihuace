import { Request, Response, NextFunction } from 'express';
import { AppError, formatError, isOperationalError, Errors } from '../utils/errors';

// 异步错误包装器
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// 404错误处理
export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  const error = Errors.notFound('API端点', req.originalUrl);
  next(error);
};

// 全局错误处理中间件
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // 记录错误日志
  logError(err, req);

  // 格式化错误响应
  const formattedError = formatError(err);

  // 设置响应状态码
  const statusCode = err instanceof AppError ? err.statusCode : 500;

  // 发送错误响应
  res.status(statusCode).json({
    ...formattedError,
    // 开发环境下返回错误栈
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      originalError: err.message,
    }),
  });

  // 非操作性错误需要重启服务
  if (!isOperationalError(err)) {
    console.error('非操作性错误，考虑重启服务:', err);
    // 在生产环境可以发送告警或重启进程
    if (process.env.NODE_ENV === 'production') {
      // process.exit(1);
    }
  }
};

// 错误日志记录
function logError(err: Error, req: Request) {
  const logData = {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    error: {
      name: err.name,
      message: err.message,
      stack: err.stack,
      code: (err as any).code,
    },
    body: req.body,
    query: req.query,
    params: req.params,
    user: (req as any).user?.id,
  };

  // 根据错误级别使用不同的日志方法
  if (err instanceof AppError && err.isOperational) {
    console.warn('操作性错误:', JSON.stringify(logData, null, 2));
  } else {
    console.error('系统错误:', JSON.stringify(logData, null, 2));
  }

  // 在生产环境，可以将错误发送到日志服务
  if (process.env.NODE_ENV === 'production') {
    // 发送到日志服务如 Sentry、LogRocket 等
    // sendToLoggingService(logData);
  }
}

// 未捕获的Promise拒绝处理
export const handleUnhandledRejection = () => {
  process.on('unhandledRejection', (reason: Error, promise: Promise<any>) => {
    console.error('未处理的Promise拒绝:', reason);
    console.error('Promise:', promise);

    // 记录错误并优雅关闭
    if (process.env.NODE_ENV === 'production') {
      // 给服务器时间响应正在进行的请求
      console.error('服务器将在30秒后关闭...');
      setTimeout(() => {
        process.exit(1);
      }, 30000);
    }
  });
};

// 未捕获的异常处理
export const handleUncaughtException = () => {
  process.on('uncaughtException', (error: Error) => {
    console.error('未捕获的异常:', error);

    // 立即关闭，因为应用可能处于不一致状态
    console.error('服务器即将关闭...');
    process.exit(1);
  });
};

// 优雅关闭处理
export const handleGracefulShutdown = (server: any) => {
  const gracefulShutdown = (signal: string) => {
    console.log(`收到 ${signal} 信号，开始优雅关闭...`);

    server.close(() => {
      console.log('HTTP服务器已关闭');

      // 关闭数据库连接
      // prisma.$disconnect();

      // 关闭其他资源
      process.exit(0);
    });

    // 如果30秒后还没关闭，强制退出
    setTimeout(() => {
      console.error('无法优雅关闭，强制退出');
      process.exit(1);
    }, 30000);
  };

  // 监听终止信号
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
};