// 自定义错误类型系统

export enum ErrorCode {
  // 认证错误 (1xxx)
  UNAUTHORIZED = 'AUTH_001',
  INVALID_CREDENTIALS = 'AUTH_002',
  TOKEN_EXPIRED = 'AUTH_003',
  TOKEN_INVALID = 'AUTH_004',
  INSUFFICIENT_PERMISSIONS = 'AUTH_005',

  // 验证错误 (2xxx)
  VALIDATION_ERROR = 'VAL_001',
  INVALID_INPUT = 'VAL_002',
  MISSING_REQUIRED_FIELD = 'VAL_003',
  INVALID_FORMAT = 'VAL_004',

  // 业务逻辑错误 (3xxx)
  RESOURCE_NOT_FOUND = 'BIZ_001',
  RESOURCE_ALREADY_EXISTS = 'BIZ_002',
  OPERATION_NOT_ALLOWED = 'BIZ_003',
  QUOTA_EXCEEDED = 'BIZ_004',
  PAYMENT_REQUIRED = 'BIZ_005',

  // 文件处理错误 (4xxx)
  FILE_TOO_LARGE = 'FILE_001',
  UNSUPPORTED_FILE_TYPE = 'FILE_002',
  FILE_UPLOAD_FAILED = 'FILE_003',
  FILE_PROCESSING_FAILED = 'FILE_004',

  // AI服务错误 (5xxx)
  AI_SERVICE_UNAVAILABLE = 'AI_001',
  AI_CREDITS_INSUFFICIENT = 'AI_002',
  AI_PROCESSING_FAILED = 'AI_003',
  AI_RATE_LIMIT = 'AI_004',

  // 系统错误 (9xxx)
  INTERNAL_SERVER_ERROR = 'SYS_001',
  DATABASE_ERROR = 'SYS_002',
  EXTERNAL_SERVICE_ERROR = 'SYS_003',
  CONFIGURATION_ERROR = 'SYS_004',
}

export interface ErrorDetails {
  field?: string;
  constraint?: string;
  value?: any;
  suggestion?: string;
}

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly details?: ErrorDetails | ErrorDetails[];

  constructor(
    code: ErrorCode,
    message: string,
    statusCode: number = 500,
    isOperational: boolean = true,
    details?: ErrorDetails | ErrorDetails[]
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);

    this.code = code;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;

    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        details: this.details,
        timestamp: new Date().toISOString(),
      }
    };
  }
}

// 预定义的错误工厂函数
export class Errors {
  // 认证错误
  static unauthorized(message = '未授权访问'): AppError {
    return new AppError(ErrorCode.UNAUTHORIZED, message, 401);
  }

  static invalidCredentials(message = '邮箱或密码错误'): AppError {
    return new AppError(ErrorCode.INVALID_CREDENTIALS, message, 401);
  }

  static tokenExpired(message = '登录已过期，请重新登录'): AppError {
    return new AppError(ErrorCode.TOKEN_EXPIRED, message, 401);
  }

  static insufficientPermissions(message = '权限不足'): AppError {
    return new AppError(ErrorCode.INSUFFICIENT_PERMISSIONS, message, 403);
  }

  // 验证错误
  static validation(message: string, details?: ErrorDetails[]): AppError {
    return new AppError(ErrorCode.VALIDATION_ERROR, message, 400, true, details);
  }

  static invalidInput(field: string, message: string): AppError {
    return new AppError(
      ErrorCode.INVALID_INPUT,
      message,
      400,
      true,
      { field }
    );
  }

  static missingField(field: string): AppError {
    return new AppError(
      ErrorCode.MISSING_REQUIRED_FIELD,
      `缺少必填字段: ${field}`,
      400,
      true,
      { field }
    );
  }

  // 业务逻辑错误
  static notFound(resource: string, id?: string): AppError {
    const message = id
      ? `未找到${resource}: ${id}`
      : `未找到${resource}`;
    return new AppError(ErrorCode.RESOURCE_NOT_FOUND, message, 404);
  }

  static alreadyExists(resource: string, field?: string): AppError {
    const message = field
      ? `${resource}已存在: ${field}`
      : `${resource}已存在`;
    return new AppError(ErrorCode.RESOURCE_ALREADY_EXISTS, message, 409);
  }

  static operationNotAllowed(message: string): AppError {
    return new AppError(ErrorCode.OPERATION_NOT_ALLOWED, message, 403);
  }

  static quotaExceeded(resource: string, limit: number): AppError {
    return new AppError(
      ErrorCode.QUOTA_EXCEEDED,
      `${resource}超过限制: ${limit}`,
      429,
      true,
      { suggestion: '请升级会员以提高限额' }
    );
  }

  // 文件错误
  static fileTooLarge(maxSize: string): AppError {
    return new AppError(
      ErrorCode.FILE_TOO_LARGE,
      `文件大小超过限制: ${maxSize}`,
      413,
      true,
      { suggestion: '请压缩文件或分割上传' }
    );
  }

  static unsupportedFileType(supportedTypes: string[]): AppError {
    return new AppError(
      ErrorCode.UNSUPPORTED_FILE_TYPE,
      `不支持的文件类型，支持的格式: ${supportedTypes.join(', ')}`,
      415
    );
  }

  static fileUploadFailed(reason?: string): AppError {
    const message = reason
      ? `文件上传失败: ${reason}`
      : '文件上传失败';
    return new AppError(ErrorCode.FILE_UPLOAD_FAILED, message, 500);
  }

  // AI服务错误
  static aiServiceUnavailable(message = 'AI服务暂时不可用'): AppError {
    return new AppError(
      ErrorCode.AI_SERVICE_UNAVAILABLE,
      message,
      503,
      true,
      { suggestion: '请稍后重试' }
    );
  }

  static aiCreditsInsufficient(required: number, available: number): AppError {
    return new AppError(
      ErrorCode.AI_CREDITS_INSUFFICIENT,
      `AI积分不足，需要${required}积分，当前${available}积分`,
      402,
      true,
      { suggestion: '请充值积分或升级会员' }
    );
  }

  // 系统错误
  static internal(message = '服务器内部错误', error?: Error): AppError {
    console.error('Internal error:', error);
    return new AppError(
      ErrorCode.INTERNAL_SERVER_ERROR,
      message,
      500,
      false
    );
  }

  static database(operation: string, error?: Error): AppError {
    console.error(`Database error during ${operation}:`, error);
    return new AppError(
      ErrorCode.DATABASE_ERROR,
      '数据库操作失败',
      500,
      false
    );
  }

  static externalService(service: string, error?: Error): AppError {
    console.error(`External service error (${service}):`, error);
    return new AppError(
      ErrorCode.EXTERNAL_SERVICE_ERROR,
      `外部服务错误: ${service}`,
      502,
      true
    );
  }
}

// 错误处理工具函数
export function isOperationalError(error: Error): boolean {
  if (error instanceof AppError) {
    return error.isOperational;
  }
  return false;
}

export function formatError(error: any): any {
  if (error instanceof AppError) {
    return error.toJSON();
  }

  // 处理 Prisma 错误
  if (error.code?.startsWith('P')) {
    return handlePrismaError(error);
  }

  // 处理验证错误
  if (error.name === 'ValidationError') {
    return handleValidationError(error);
  }

  // 默认错误格式
  return {
    error: {
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message: '服务器错误，请稍后重试',
      timestamp: new Date().toISOString(),
    }
  };
}

function handlePrismaError(error: any): any {
  const errorMap: Record<string, () => AppError> = {
    P2002: () => Errors.alreadyExists('记录', error.meta?.target),
    P2025: () => Errors.notFound('记录'),
    P2003: () => Errors.validation('外键约束失败'),
    P2024: () => Errors.database('连接超时'),
  };

  const handler = errorMap[error.code];
  if (handler) {
    return handler().toJSON();
  }

  return Errors.database('操作', error).toJSON();
}

function handleValidationError(error: any): any {
  const details = Object.keys(error.errors || {}).map(field => ({
    field,
    message: error.errors[field].message,
    value: error.errors[field].value,
  }));

  return Errors.validation('验证失败', details).toJSON();
}