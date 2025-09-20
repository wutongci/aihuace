# AI画册系统 - 快速开始指南

## 系统概述

AI画册系统是一个基于Next.js 14的Web应用，支持将Word/PDF文档转换为精美的在线画册，配备AI增强功能和模板系统。

## 环境要求

- Node.js 20+ LTS
- MySQL 8.0+
- Redis 6.0+ (可选，用于缓存)
- pnpm 8+ (推荐) 或 npm 9+

## 快速安装

### 1. 克隆项目

```bash
git clone https://github.com/your-org/aihuace.git
cd aihuace
```

### 2. 安装依赖

```bash
pnpm install
```

### 3. 环境配置

复制环境变量模板：

```bash
cp .env.example .env.local
```

编辑 `.env.local` 文件：

```env
# Database
DATABASE_URL="mysql://user:password@localhost:3306/aihuace"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# AI Service
OPENAI_API_KEY="your-openai-api-key"

# Storage (选择一个)
AWS_S3_BUCKET="your-bucket"
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
# 或
ALIYUN_OSS_BUCKET="your-bucket"
ALIYUN_ACCESS_KEY_ID="your-access-key"
ALIYUN_ACCESS_KEY_SECRET="your-secret"

# Payment (可选)
ALIPAY_APP_ID="your-app-id"
WECHAT_PAY_MERCHANT_ID="your-merchant-id"
```

### 4. 数据库初始化

```bash
# 创建数据库
mysql -u root -p -e "CREATE DATABASE aihuace CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 运行迁移
pnpm prisma migrate dev

# 导入种子数据（可选）
pnpm prisma db seed
```

### 5. 启动开发服务器

```bash
pnpm dev
```

访问 http://localhost:3000 查看应用。

## 核心功能演示

### 场景1: 用户注册并上传文档

```typescript
// 测试脚本: tests/e2e/user-journey.spec.ts
test('用户可以注册并上传Word文档', async ({ page }) => {
  // 1. 访问注册页面
  await page.goto('/register');

  // 2. 填写注册信息
  await page.fill('[name="email"]', 'test@example.com');
  await page.fill('[name="username"]', 'testuser');
  await page.fill('[name="password"]', 'Test123456!');
  await page.click('button[type="submit"]');

  // 3. 验证登录成功
  await expect(page).toHaveURL('/dashboard');

  // 4. 上传Word文档
  await page.click('button:has-text("新建画册")');
  await page.setInputFiles('input[type="file"]', 'samples/test.docx');

  // 5. 选择模板
  await page.click('[data-template-id="modern"]');

  // 6. 确认转换
  await page.click('button:has-text("开始转换")');

  // 7. 验证画册创建成功
  await expect(page.locator('.album-card')).toBeVisible();
});
```

### 场景2: 编辑画册并分享

```typescript
test('用户可以编辑画册并生成分享链接', async ({ page }) => {
  // 前置：登录
  await loginAs(page, 'testuser', 'Test123456!');

  // 1. 打开画册编辑器
  await page.click('.album-card:first-child');
  await page.click('button:has-text("编辑")');

  // 2. 修改标题
  await page.fill('[name="title"]', '我的精美画册');

  // 3. 添加新页面
  await page.click('button:has-text("添加页面")');
  await page.fill('[name="pageTitle"]', '第二章');
  await page.fill('[name="pageContent"]', '这是新页面的内容');

  // 4. 保存更改
  await page.click('button:has-text("保存")');

  // 5. 生成分享链接
  await page.click('button:has-text("分享")');
  await page.click('button:has-text("生成链接")');

  // 6. 验证分享链接
  const shareLink = await page.locator('.share-link').textContent();
  expect(shareLink).toMatch(/https:\/\/.*\/s\/[a-zA-Z0-9]+/);
});
```

### 场景3: AI增强内容

```typescript
test('用户可以使用AI优化画册内容', async ({ page }) => {
  await loginAs(page, 'testuser', 'Test123456!');

  // 1. 打开画册编辑器
  await page.goto('/albums/123/edit');

  // 2. 选择页面
  await page.click('.page-item:first-child');

  // 3. 点击AI增强
  await page.click('button:has-text("AI优化")');

  // 4. 选择优化类型
  await page.click('[data-enhance="improve-writing"]');

  // 5. 确认优化
  await page.click('button:has-text("开始优化")');

  // 6. 等待AI处理
  await page.waitForSelector('.ai-result', { timeout: 30000 });

  // 7. 应用更改
  await page.click('button:has-text("应用")');

  // 8. 验证内容已更新
  const content = await page.locator('.page-content').textContent();
  expect(content).not.toBe('原始内容');
});
```

## 项目结构

```
aihuace/
├── frontend/               # Next.js前端
│   ├── src/
│   │   ├── app/           # App Router页面
│   │   ├── components/    # React组件
│   │   ├── lib/          # 工具函数
│   │   └── styles/       # 样式文件
│   └── public/           # 静态资源
│
├── backend/               # API后端
│   ├── src/
│   │   ├── api/          # API路由
│   │   ├── services/     # 业务逻辑
│   │   ├── models/       # 数据模型
│   │   └── lib/          # 共享库
│   └── prisma/           # 数据库schema
│
├── specs/                 # 规格文档
│   └── 001-ai-https-www/
│       ├── spec.md       # 功能规格
│       ├── plan.md       # 实施计划
│       ├── research.md   # 技术研究
│       ├── data-model.md # 数据模型
│       └── contracts/    # API契约
│
└── tests/                # 测试文件
    ├── unit/            # 单元测试
    ├── integration/     # 集成测试
    └── e2e/            # 端到端测试
```

## 常用命令

```bash
# 开发
pnpm dev              # 启动开发服务器
pnpm build            # 构建生产版本
pnpm start            # 启动生产服务器

# 测试
pnpm test            # 运行单元测试
pnpm test:e2e        # 运行端到端测试
pnpm test:coverage   # 生成覆盖率报告

# 数据库
pnpm prisma migrate dev    # 创建/应用迁移
pnpm prisma studio        # 打开数据库GUI
pnpm prisma generate      # 生成Prisma Client

# 代码质量
pnpm lint            # 运行ESLint
pnpm format          # 格式化代码
pnpm typecheck       # TypeScript类型检查
```

## API测试

### 使用cURL测试

```bash
# 注册用户
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "Test123456!"
  }'

# 登录获取token
TOKEN=$(curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "Test123456!"
  }' | jq -r '.accessToken')

# 创建画册
curl -X POST http://localhost:3000/api/v1/albums \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "我的画册",
    "description": "测试画册"
  }'
```

### 使用Postman

导入 `docs/postman-collection.json` 到Postman中，包含完整的API测试集合。

## 部署指南

### Vercel部署（推荐）

```bash
# 安装Vercel CLI
npm i -g vercel

# 部署
vercel

# 设置环境变量
vercel env add DATABASE_URL
vercel env add NEXTAUTH_SECRET
# ... 其他环境变量
```

### Docker部署

```bash
# 构建镜像
docker build -t aihuace:latest .

# 运行容器
docker run -d \
  -p 3000:3000 \
  --env-file .env.production \
  aihuace:latest
```

## 故障排除

### 常见问题

1. **数据库连接失败**
   - 检查MySQL服务是否运行
   - 验证DATABASE_URL格式是否正确
   - 确保数据库用户有足够权限

2. **文档转换失败**
   - 检查文件格式是否支持
   - 验证文件大小是否超限（默认10MB）
   - 查看服务器日志获取详细错误

3. **AI功能不工作**
   - 验证OPENAI_API_KEY是否有效
   - 检查API配额是否充足
   - 确认网络可以访问OpenAI服务

### 获取帮助

- 📖 [完整文档](https://docs.aihuace.com)
- 💬 [Discord社区](https://discord.gg/aihuace)
- 🐛 [提交Issue](https://github.com/your-org/aihuace/issues)
- 📧 [技术支持](mailto:support@aihuace.com)

## 下一步

1. 阅读[架构文档](./docs/architecture.md)了解系统设计
2. 查看[API文档](./docs/api.md)了解接口详情
3. 参考[贡献指南](./CONTRIBUTING.md)参与开发
4. 浏览[示例画册](https://demo.aihuace.com)查看效果

---

祝您使用愉快！如有问题请随时联系我们。