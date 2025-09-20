# Data Model Specification

**Feature**: AI画册系统
**Date**: 2025-01-19
**Database**: MySQL 8 with Prisma ORM

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Album : creates
    User ||--o{ MediaFile : uploads
    User ||--o{ Share : generates
    User ||--o{ AITask : requests
    User ||--o{ Payment : makes
    Album ||--o{ Page : contains
    Album ||--o{ Share : has
    Album }o--|| Template : uses
    Page ||--o{ MediaFile : includes
    AITask }o--|| Album : enhances

    User {
        string id PK
        string email UK
        string username UK
        string password
        string nickname
        string avatar
        enum role
        enum vipLevel
        datetime vipExpiry
        int storageUsed
        int storageLimit
        datetime createdAt
        datetime updatedAt
    }

    Album {
        string id PK
        string userId FK
        string templateId FK
        string title
        string description
        string coverImage
        json settings
        enum status
        int viewCount
        datetime createdAt
        datetime updatedAt
        datetime publishedAt
    }

    Page {
        string id PK
        string albumId FK
        int orderIndex
        string title
        string content
        json layout
        json styles
        datetime createdAt
        datetime updatedAt
    }

    MediaFile {
        string id PK
        string userId FK
        string originalName
        string storagePath
        string cdnUrl
        enum fileType
        int fileSize
        json metadata
        datetime createdAt
    }

    Template {
        string id PK
        string name
        string description
        string thumbnail
        json defaultSettings
        json layouts
        boolean isPremium
        int usageCount
        datetime createdAt
        datetime updatedAt
    }

    Share {
        string id PK
        string albumId FK
        string userId FK
        string shortCode UK
        string password
        datetime expiry
        int viewCount
        int maxViews
        boolean allowDownload
        datetime createdAt
    }

    AITask {
        string id PK
        string userId FK
        string albumId FK
        enum taskType
        json input
        json output
        enum status
        int credits
        datetime startedAt
        datetime completedAt
        datetime createdAt
    }

    Payment {
        string id PK
        string userId FK
        string orderId UK
        enum type
        decimal amount
        enum status
        json details
        datetime createdAt
        datetime paidAt
    }
```

## Entity Definitions

### User (用户)
核心用户实体，管理认证、权限和配额。

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| id | UUID | PK, NOT NULL | 用户唯一标识 |
| email | VARCHAR(255) | UK, NOT NULL | 邮箱地址 |
| username | VARCHAR(50) | UK, NOT NULL | 用户名 |
| password | VARCHAR(255) | NOT NULL | 加密密码 |
| nickname | VARCHAR(100) | NULL | 显示昵称 |
| avatar | VARCHAR(500) | NULL | 头像URL |
| role | ENUM | NOT NULL, DEFAULT 'user' | 角色: user, admin |
| vipLevel | ENUM | NOT NULL, DEFAULT 'free' | VIP等级: free, basic, pro, enterprise |
| vipExpiry | DATETIME | NULL | VIP过期时间 |
| storageUsed | BIGINT | NOT NULL, DEFAULT 0 | 已用存储(bytes) |
| storageLimit | BIGINT | NOT NULL, DEFAULT 104857600 | 存储限制(bytes) |
| createdAt | DATETIME | NOT NULL | 创建时间 |
| updatedAt | DATETIME | NOT NULL | 更新时间 |

**索引**:
- idx_user_email (email)
- idx_user_username (username)
- idx_user_vip (vipLevel, vipExpiry)

### Album (画册)
画册主体，包含多个页面和设置。

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| id | UUID | PK, NOT NULL | 画册唯一标识 |
| userId | UUID | FK, NOT NULL | 创建者ID |
| templateId | UUID | FK, NULL | 使用的模板ID |
| title | VARCHAR(200) | NOT NULL | 画册标题 |
| description | TEXT | NULL | 画册描述 |
| coverImage | VARCHAR(500) | NULL | 封面图URL |
| settings | JSON | NOT NULL, DEFAULT '{}' | 画册设置 |
| status | ENUM | NOT NULL, DEFAULT 'draft' | 状态: draft, published, archived |
| viewCount | INT | NOT NULL, DEFAULT 0 | 浏览次数 |
| createdAt | DATETIME | NOT NULL | 创建时间 |
| updatedAt | DATETIME | NOT NULL | 更新时间 |
| publishedAt | DATETIME | NULL | 发布时间 |

**索引**:
- idx_album_user (userId)
- idx_album_status (status, publishedAt)
- idx_album_template (templateId)

### Page (页面)
画册中的单个页面。

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| id | UUID | PK, NOT NULL | 页面唯一标识 |
| albumId | UUID | FK, NOT NULL | 所属画册ID |
| orderIndex | INT | NOT NULL | 排序索引 |
| title | VARCHAR(200) | NULL | 页面标题 |
| content | TEXT | NULL | 页面内容(Markdown/HTML) |
| layout | JSON | NOT NULL, DEFAULT '{}' | 布局配置 |
| styles | JSON | NOT NULL, DEFAULT '{}' | 样式配置 |
| createdAt | DATETIME | NOT NULL | 创建时间 |
| updatedAt | DATETIME | NOT NULL | 更新时间 |

**索引**:
- idx_page_album (albumId, orderIndex)

### MediaFile (媒体文件)
用户上传的文件资源。

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| id | UUID | PK, NOT NULL | 文件唯一标识 |
| userId | UUID | FK, NOT NULL | 上传者ID |
| originalName | VARCHAR(500) | NOT NULL | 原始文件名 |
| storagePath | VARCHAR(1000) | NOT NULL | 存储路径 |
| cdnUrl | VARCHAR(1000) | NULL | CDN URL |
| fileType | ENUM | NOT NULL | 类型: image, video, document, audio |
| fileSize | BIGINT | NOT NULL | 文件大小(bytes) |
| metadata | JSON | NOT NULL, DEFAULT '{}' | 元数据(尺寸、时长等) |
| createdAt | DATETIME | NOT NULL | 上传时间 |

**索引**:
- idx_media_user (userId)
- idx_media_type (fileType)

### Template (模板)
预设的画册模板。

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| id | UUID | PK, NOT NULL | 模板唯一标识 |
| name | VARCHAR(100) | NOT NULL | 模板名称 |
| description | TEXT | NULL | 模板描述 |
| thumbnail | VARCHAR(500) | NULL | 缩略图URL |
| defaultSettings | JSON | NOT NULL | 默认设置 |
| layouts | JSON | NOT NULL | 布局配置 |
| isPremium | BOOLEAN | NOT NULL, DEFAULT false | 是否付费模板 |
| usageCount | INT | NOT NULL, DEFAULT 0 | 使用次数 |
| createdAt | DATETIME | NOT NULL | 创建时间 |
| updatedAt | DATETIME | NOT NULL | 更新时间 |

**索引**:
- idx_template_premium (isPremium)
- idx_template_usage (usageCount)

### Share (分享)
画册分享链接管理。

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| id | UUID | PK, NOT NULL | 分享唯一标识 |
| albumId | UUID | FK, NOT NULL | 画册ID |
| userId | UUID | FK, NOT NULL | 创建者ID |
| shortCode | VARCHAR(20) | UK, NOT NULL | 短链接码 |
| password | VARCHAR(50) | NULL | 访问密码 |
| expiry | DATETIME | NULL | 过期时间 |
| viewCount | INT | NOT NULL, DEFAULT 0 | 查看次数 |
| maxViews | INT | NULL | 最大查看次数 |
| allowDownload | BOOLEAN | NOT NULL, DEFAULT false | 允许下载 |
| createdAt | DATETIME | NOT NULL | 创建时间 |

**索引**:
- idx_share_code (shortCode)
- idx_share_album (albumId)
- idx_share_expiry (expiry)

### AITask (AI任务)
AI处理任务记录。

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| id | UUID | PK, NOT NULL | 任务唯一标识 |
| userId | UUID | FK, NOT NULL | 用户ID |
| albumId | UUID | FK, NULL | 相关画册ID |
| taskType | ENUM | NOT NULL | 任务类型: enhance, generate, optimize |
| input | JSON | NOT NULL | 输入参数 |
| output | JSON | NULL | 输出结果 |
| status | ENUM | NOT NULL | 状态: pending, processing, completed, failed |
| credits | INT | NOT NULL, DEFAULT 0 | 消耗积分 |
| startedAt | DATETIME | NULL | 开始时间 |
| completedAt | DATETIME | NULL | 完成时间 |
| createdAt | DATETIME | NOT NULL | 创建时间 |

**索引**:
- idx_ai_user (userId)
- idx_ai_status (status)
- idx_ai_album (albumId)

### Payment (支付记录)
用户支付和订阅记录。

| Field | Type | Constraints | Description |
|-------|------|------------|-------------|
| id | UUID | PK, NOT NULL | 支付唯一标识 |
| userId | UUID | FK, NOT NULL | 用户ID |
| orderId | VARCHAR(100) | UK, NOT NULL | 订单号 |
| type | ENUM | NOT NULL | 类型: vip, credits, storage |
| amount | DECIMAL(10,2) | NOT NULL | 金额 |
| status | ENUM | NOT NULL | 状态: pending, paid, failed, refunded |
| details | JSON | NOT NULL | 支付详情 |
| createdAt | DATETIME | NOT NULL | 创建时间 |
| paidAt | DATETIME | NULL | 支付时间 |

**索引**:
- idx_payment_user (userId)
- idx_payment_order (orderId)
- idx_payment_status (status)

## 状态机定义

### Album Status
```
draft → published → archived
draft → archived
published → draft (unpublish)
```

### AITask Status
```
pending → processing → completed
pending → processing → failed
processing → failed
```

### Payment Status
```
pending → paid
pending → failed
paid → refunded
```

## 数据验证规则

### User
- email: 有效邮箱格式
- username: 3-50字符，字母数字下划线
- password: 最少8字符，包含大小写和数字
- storageLimit: 最小100MB，最大10GB

### Album
- title: 1-200字符
- viewCount: 非负整数
- pages: 最多100页(VIP可更多)

### Share
- shortCode: 6-20字符，URL安全
- password: 可选，4-20字符
- maxViews: 可选，1-10000

### MediaFile
- fileSize: 最大100MB(可配置)
- fileType: 支持的MIME类型列表

## 性能考虑

1. **索引策略**
   - 所有外键添加索引
   - 常用查询字段建立复合索引
   - JSON字段使用虚拟列索引

2. **分区策略**
   - MediaFile按月分区
   - AITask按状态分区
   - Payment按年分区

3. **缓存策略**
   - User信息缓存1小时
   - Album热门内容缓存10分钟
   - Template缓存24小时