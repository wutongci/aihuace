# AI画册系统

一个基于Next.js 14和MySQL的AI增强画册管理系统，支持文档转换、模板系统和智能内容优化。

## 功能特性

- 📄 **文档转换**: 支持Word和PDF文档自动转换为精美画册
- 🎨 **模板系统**: 多种预设模板，快速创建专业画册
- 🤖 **AI增强**: 智能内容优化、文字润色和图片处理
- 🔗 **分享管理**: 生成分享链接，支持密码保护和访问控制
- 👥 **用户系统**: 完整的认证和权限管理
- 💎 **VIP功能**: 分级会员体系，解锁高级功能

## 技术栈

### 前端
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Zustand (状态管理)

### 后端
- Node.js + Express
- Prisma ORM
- MySQL 8
- JWT认证
- Redis缓存

### 基础设施
- Docker容器化
- Nginx反向代理
- S3/OSS对象存储

## 快速开始

### 环境要求

- Node.js 20+
- MySQL 8.0+
- Redis 6.0+ (可选)
- Docker & Docker Compose (可选)

### 本地开发

1. **克隆项目**
```bash
git clone https://github.com/your-org/aihuace.git
cd aihuace
```

2. **安装依赖**
```bash
# 后端
cd backend
npm install

# 前端
cd ../frontend
npm install
```

3. **配置环境变量**
```bash
# 后端
cp backend/.env.example backend/.env
# 编辑 backend/.env 填入数据库等配置

# 前端
cp frontend/.env.example frontend/.env.local
# 编辑 frontend/.env.local 填入API地址等配置
```

4. **初始化数据库**
```bash
cd backend
npx prisma migrate dev
npx prisma db seed # 可选：导入测试数据
```

5. **启动服务**
```bash
# 后端 (新终端)
cd backend
npm run dev

# 前端 (新终端)
cd frontend
npm run dev
```

访问 http://localhost:3000 查看应用

### Docker部署

```bash
# 使用Docker Compose一键启动
docker-compose up -d

# 初始化数据库
docker-compose exec backend npx prisma migrate deploy
```

## 项目结构

```
aihuace/
├── frontend/           # Next.js前端应用
│   ├── app/           # 页面路由
│   ├── components/    # React组件
│   └── public/        # 静态资源
│
├── backend/           # Express后端API
│   ├── src/
│   │   ├── api/      # API路由
│   │   ├── services/ # 业务逻辑
│   │   └── middleware/# 中间件
│   └── prisma/       # 数据库模型
│
├── shared/           # 共享类型定义
│
├── specs/            # 项目规格文档
│   └── 001-ai-https-www/
│       ├── spec.md   # 功能规格
│       ├── plan.md   # 实施计划
│       └── tasks.md  # 任务清单
│
└── docker-compose.yml # Docker编排配置
```

## API文档

API文档采用OpenAPI 3.0规范，详见 `specs/001-ai-https-www/contracts/api-spec.yaml`

主要端点：
- `/api/v1/auth/*` - 认证相关
- `/api/v1/albums/*` - 画册管理
- `/api/v1/documents/*` - 文档转换
- `/api/v1/media/*` - 媒体上传
- `/api/v1/ai/*` - AI功能
- `/api/v1/share/*` - 分享管理

## 开发指南

### 添加新功能

1. 在 `specs/` 下创建功能规格文档
2. 使用TDD方式编写测试
3. 实现功能代码
4. 更新文档和示例

### 测试

```bash
# 后端测试
cd backend
npm test
npm run test:coverage

# 前端测试
cd frontend
npm test
```

### 代码规范

```bash
# 运行linter
npm run lint

# 自动修复
npm run lint:fix

# 格式化代码
npm run format
```

## 部署

### Vercel部署（前端）

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-org/aihuace)

### 生产环境配置

1. 设置环境变量
2. 配置SSL证书
3. 启用CDN加速
4. 配置备份策略

## 贡献

欢迎提交Pull Request或Issue！

### 贡献流程

1. Fork项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

## 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

## 联系方式

- 项目主页: [https://github.com/your-org/aihuace](https://github.com/your-org/aihuace)
- Issue追踪: [https://github.com/your-org/aihuace/issues](https://github.com/your-org/aihuace/issues)
- 邮箱: support@aihuace.com

## 致谢

感谢所有贡献者和开源社区的支持！

---

**注意**: 本项目仍在积极开发中，API可能会有变更。