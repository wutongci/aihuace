import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'AI画册系统 API',
      version: '1.0.0',
      description: `
        AI增强的画册管理系统API文档

        ## 功能特性
        - 📄 文档转换: Word/PDF自动转换为精美画册
        - 🎨 模板系统: 多种预设模板快速创建
        - 🤖 AI增强: 智能内容优化和图片处理
        - 🔗 分享管理: 生成分享链接，支持密码保护
        - 👥 用户系统: 完整的认证和权限管理
        - 💎 VIP功能: 分级会员体系

        ## 认证
        大部分API需要JWT认证。在登录后获取token，并在请求头中添加:
        \`Authorization: Bearer <token>\`
      `,
      contact: {
        name: 'API Support',
        email: 'api@aihuace.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server',
      },
      {
        url: 'https://api.aihuace.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
                details: { type: 'object' },
              },
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            email: { type: 'string', format: 'email' },
            username: { type: 'string' },
            vipLevel: {
              type: 'string',
              enum: ['FREE', 'BASIC', 'PREMIUM', 'ENTERPRISE'],
            },
            aiCredits: { type: 'integer' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Album: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            title: { type: 'string' },
            description: { type: 'string' },
            coverImage: { type: 'string' },
            templateId: { type: 'string' },
            isPublic: { type: 'boolean' },
            userId: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            pages: {
              type: 'array',
              items: { $ref: '#/components/schemas/Page' },
            },
          },
        },
        Page: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            albumId: { type: 'string' },
            pageNumber: { type: 'integer' },
            content: { type: 'object' },
            layout: { type: 'object' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            mediaFiles: {
              type: 'array',
              items: { $ref: '#/components/schemas/MediaFile' },
            },
          },
        },
        MediaFile: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            filename: { type: 'string' },
            mimeType: { type: 'string' },
            size: { type: 'integer' },
            url: { type: 'string', format: 'uri' },
            thumbnailUrl: { type: 'string', format: 'uri' },
            metadata: { type: 'object' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Share: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            albumId: { type: 'string' },
            shareCode: { type: 'string' },
            password: { type: 'string' },
            expiresAt: { type: 'string', format: 'date-time' },
            viewCount: { type: 'integer' },
            maxViews: { type: 'integer' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    tags: [
      { name: 'Auth', description: '用户认证相关接口' },
      { name: 'Albums', description: '画册管理接口' },
      { name: 'Documents', description: '文档转换接口' },
      { name: 'Media', description: '媒体文件上传接口' },
      { name: 'AI', description: 'AI增强功能接口' },
      { name: 'Share', description: '分享管理接口' },
    ],
  },
  apis: ['./src/api/v1/*.router.ts', './src/api/v1/*.yaml'],
};

export const swaggerSpec = swaggerJsdoc(options);