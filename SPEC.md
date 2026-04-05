# 找搭子网站 - 技术规范文档 (SPEC.md)

## 1. 项目概述

### 1.1 项目背景
"找搭子"是一个社交匹配平台，帮助用户快速找到志同道合的伙伴一起参加活动。平台支持运动健身、休闲娱乐、户外旅行三类场景，通过发布活动、智能匹配、站内私信、信用评价等功能，解决线下社交中"找人难"的痛点。

### 1.2 项目目标
- MVP阶段：验证核心功能，快速上线获取用户反馈
- 开发周期：1-2周
- 用户规模：100-1000用户
- 核心价值：降低线下社交门槛，建立信任机制

### 1.3 核心功能
| 功能模块 | 描述 |
|---------|------|
| 用户系统 | 注册登录、个人资料、兴趣标签 |
| 活动系统 | 发布、浏览、筛选、报名、审核、取消 |
| 匹配系统 | 发布-报名模式 + 系统智能推荐 |
| 沟通系统 | 站内私信（融云IM），支持建群 |
| 信用系统 | 双向评价、信用分、爽约记录 |
| 安全机制 | 举报审核、黑名单、安全提醒 |

---

## 2. 技术栈选型

### 2.1 前端技术栈

| 技术 | 版本 | 用途 | 说明 |
|------|------|------|------|
| Next.js | 14.x | 框架 | React SSR/SSG框架，支持API Routes |
| React | 18.x | UI库 | 前端框架 |
| TypeScript | 5.x | 类型系统 | 类型安全开发 |
| Chakra UI | 2.x | UI组件库 | 简洁现代的组件库 |
| Zustand | 4.x | 状态管理 | 轻量级全局状态管理 |
| TanStack Query | 4.x | 数据获取 | 服务端状态管理 |

### 2.2 后端技术栈

| 技术 | 版本 | 用途 | 说明 |
|------|------|------|------|
| Next.js API Routes | - | 后端服务 | Serverless Functions |
| Prisma ORM | 5.x | 数据库ORM | 类型安全的数据库访问 |
| PostgreSQL | 15+ | 数据库 | 主数据库（Supabase/Neon） |
| JWT | - | 认证 | 用户会话管理 |
| Zod | 3.x | 数据验证 | 请求/响应数据校验 |

### 2.3 第三方服务

| 服务 | 用途 | 免费额度 | 配置说明 |
|------|------|----------|----------|
| 融云IM | 站内私信 | 100 DAU免费 | AppKey/AppSecret |
| 高德地图 | 地理位置服务 | 30万次/日 | JavaScript API Key + Web服务API Key |
| 七牛云 | 图片存储 | 10GB存储 | AccessKey/SecretKey + Bucket |
| Vercel | 部署托管 | 个人版免费 | 环境变量配置 |

---

## 3. 数据库设计

### 3.1 ER图

```
User (用户)
  ├─ Activity (活动) ──┬─ Application (报名)
  │                    └─ Review (评价)
  ├─ Message (消息)
  ├─ Report (举报)
  └─ Blacklist (黑名单)
```

### 3.2 数据模型 (Prisma Schema)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ==================== 用户模型 ====================

model User {
  id            String    @id @default(cuid())
  email         String?   @unique
  phone         String?   @unique
  password      String?   // 加密存储
  nickname      String
  avatar        String?
  gender        Gender?
  age           Int?
  city          String?
  district      String?
  location      Json?     // { lng, lat } 坐标
  bio           String?
  wechat        String?   // 微信号
  qq            String?   // QQ号
  interests     String[]  // 兴趣标签
  creditScore   Int       @default(100)  // 信用分
  noShowCount   Int       @default(0)    // 爽约次数
  isVerified    Boolean   @default(false) // 是否已认证
  verifiedAt    DateTime?
  isDeleted     Boolean   @default(false) // 软删除
  deletedAt     DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // 关联
  publishedActivities Activity[]      @relation("Publisher")
  applications       Application[]    @relation("Applicant")
  reviewsGiven       Review[]         @relation("Reviewer")
  reviewsReceived    Review[]         @relation("Reviewee")
  reportsCreated     Report[]         @relation("Reporter")
  reportsTarget      Report[]         @relation("Reported")
  blacklists         Blacklist[]      @relation("Blocker")
  blockedBy          Blacklist[]      @relation("Blocked")
}

enum Gender {
  MALE
  FEMALE
  OTHER
  SECRET
}

// ==================== 活动模型 ====================

model Activity {
  id              String       @id @default(cuid())
  title           String
  description     String       @db.Text
  category        ActivityCategory
  type            String       // 具体活动类型，如 "羽毛球"
  images          String[]     // 活动图片URL
  location        String       // 活动地点名称
  address         String?      // 详细地址
  coordinates     Json?        // { lng, lat }
  city            String
  district        String?
  startTime       DateTime
  endTime         DateTime
  maxParticipants Int          @default(2)
  minParticipants Int          @default(2)
  currentParticipants Int      @default(0)
  genderRequired  Gender?
  ageMin          Int?
  ageMax          Int?
  fee             String?      // 费用说明
  tags            String[]     // 标签
  status          ActivityStatus @default(ACTIVE)
  cancelReason    String?
  cancelTime      DateTime?
  isDeleted       Boolean      @default(false)
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt

  // 关联
  publisherId     String
  publisher       User         @relation("Publisher", fields: [publisherId], references: [id])
  applications    Application[]
  reviews         Review[]

  @@index([city])
  @@index([startTime])
  @@index([status])
  @@index([publisherId])
}

enum ActivityCategory {
  SPORTS      // 运动健身
  LEISURE     // 休闲娱乐
  OUTDOOR     // 户外旅行
}

enum ActivityStatus {
  ACTIVE      // 活跃
  FULL        // 已满员
  CANCELLED   // 已取消
  COMPLETED   // 已完成
}

// ==================== 报名申请模型 ====================

model Application {
  id          String          @id @default(cuid())
  status      ApplicationStatus @default(PENDING)
  remark      String?         // 申请备注
  noShow      Boolean         @default(false) // 是否爽约
  noShowReason String?        // 爽约原因
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt

  // 关联
  activityId  String
  activity    Activity        @relation(fields: [activityId], references: [id])
  applicantId String
  applicant   User            @relation("Applicant", fields: [applicantId], references: [id])

  @@unique([activityId, applicantId])
  @@index([activityId])
  @@index([applicantId])
}

enum ApplicationStatus {
  PENDING     // 待审核
  APPROVED    // 已通过
  REJECTED    // 已拒绝
  CANCELLED   // 已取消
}

// ==================== 评价模型 ====================

model Review {
  id          String   @id @default(cuid())
  rating      Int      // 1-5星
  comment     String?  @db.Text
  createdAt   DateTime @default(now())

  // 关联
  activityId  String
  activity    Activity @relation(fields: [activityId], references: [id])
  reviewerId  String   // 评价人
  reviewer    User     @relation("Reviewer", fields: [reviewerId], references: [id])
  revieweeId  String   // 被评价人
  reviewee    User     @relation("Reviewee", fields: [revieweeId], references: [id])

  @@unique([activityId, reviewerId, revieweeId])
  @@index([revieweeId])
}

// ==================== 举报模型 ====================

model Report {
  id          String      @id @default(cuid())
  type        ReportType
  reason      String      @db.Text
  status      ReportStatus @default(PENDING)
  handleNote  String?
  handledAt   DateTime?
  createdAt   DateTime    @default(now())

  // 关联
  reporterId  String
  reporter    User        @relation("Reporter", fields: [reporterId], references: [id])
  reportedId  String
  reported    User        @relation("Reported", fields: [reportedId], references: [id])
  activityId  String?     // 关联的活动（如果举报与活动相关）

  @@index([reportedId])
  @@index([status])
}

enum ReportType {
  FRAUD       // 欺诈
  HARASSMENT  // 骚扰
  NOSHOW      // 爽约
  OTHER       // 其他
}

enum ReportStatus {
  PENDING     // 待处理
  HANDLED     // 已处理
  DISMISSED   // 已驳回
}

// ==================== 黑名单模型 ====================

model Blacklist {
  id        String   @id @default(cuid())
  reason    String?
  createdAt DateTime @default(now())

  // 关联
  blockerId String
  blocker   User     @relation("Blocker", fields: [blockerId], references: [id])
  blockedId String
  blocked   User     @relation("Blocked", fields: [blockedId], references: [id])

  @@unique([blockerId, blockedId])
  @@index([blockerId])
  @@index([blockedId])
}
```

---

## 4. API 接口设计

### 4.1 认证模块

#### 注册
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "nickname": "用户名"
}

Response 201:
{
  "user": {
    "id": "cuid...",
    "email": "user@example.com",
    "nickname": "用户名",
    "creditScore": 100
  },
  "token": "jwt_token"
}
```

#### 登录
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response 200:
{
  "user": {
    "id": "cuid...",
    "email": "user@example.com",
    "nickname": "用户名",
    "creditScore": 100
  },
  "rongcloudToken": "rongcloud_token"
}
```

#### 获取当前用户
```http
GET /api/auth/me
Authorization: Bearer {token}

Response 200:
{
  "id": "cuid...",
  "email": "user@example.com",
  "nickname": "用户名",
  "avatar": "https://...",
  "city": "北京",
  "interests": ["运动", "旅行"],
  "creditScore": 100
}
```

### 4.2 用户模块

#### 获取用户资料
```http
GET /api/user/:userId

Response 200:
{
  "id": "cuid...",
  "nickname": "用户名",
  "avatar": "https://...",
  "gender": "MALE",
  "age": 25,
  "city": "北京",
  "bio": "我是...",
  "interests": ["运动", "旅行"],
  "creditScore": 100,
  "isVerified": true
}
```

#### 更新用户资料
```http
PUT /api/user/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "nickname": "新昵称",
  "gender": "MALE",
  "age": 25,
  "city": "北京",
  "bio": "个人简介",
  "interests": ["运动", "旅行", "学习"],
  "wechat": "wx_id",
  "location": {
    "lng": 116.4074,
    "lat": 39.9042
  }
}

Response 200:
{
  "message": "资料更新成功"
}
```

#### 上传头像
```http
POST /api/user/avatar
Authorization: Bearer {token}
Content-Type: multipart/form-data

file: <binary>

Response 200:
{
  "url": "https://qiniu.example.com/avatar/xxx.jpg"
}
```

### 4.3 活动模块

#### 发布活动
```http
POST /api/activities
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "周六羽毛球约球",
  "description": "周末约羽毛球，水平不限",
  "category": "SPORTS",
  "type": "羽毛球",
  "location": "朝阳体育馆",
  "address": "北京市朝阳区xxx路",
  "coordinates": {
    "lng": 116.4074,
    "lat": 39.9042
  },
  "city": "北京",
  "startTime": "2024-04-06T14:00:00Z",
  "endTime": "2024-04-06T16:00:00Z",
  "maxParticipants": 4,
  "minParticipants": 2,
  "fee": "场地费AA制，约20元/人",
  "tags": ["羽毛球", "运动"]
}

Response 201:
{
  "id": "cuid...",
  "title": "周六羽毛球约球",
  "status": "ACTIVE",
  "currentParticipants": 0
}
```

#### 获取活动列表
```http
GET /api/activities?page=1&limit=20&category=SPORTS&city=北京&type=羽毛球

Response 200:
{
  "total": 100,
  "page": 1,
  "limit": 20,
  "data": [
    {
      "id": "cuid...",
      "title": "周六羽毛球约球",
      "category": "SPORTS",
      "type": "羽毛球",
      "location": "朝阳体育馆",
      "startTime": "2024-04-06T14:00:00Z",
      "endTime": "2024-04-06T16:00:00Z",
      "maxParticipants": 4,
      "currentParticipants": 2,
      "publisher": {
        "id": "cuid...",
        "nickname": "发起者",
        "avatar": "https://..."
      }
    }
  ]
}
```

#### 获取活动详情
```http
GET /api/activities/:activityId

Response 200:
{
  "id": "cuid...",
  "title": "周六羽毛球约球",
  "description": "周末约羽毛球...",
  "category": "SPORTS",
  "type": "羽毛球",
  "images": ["https://..."],
  "location": "朝阳体育馆",
  "address": "北京市朝阳区xxx路",
  "coordinates": {
    "lng": 116.4074,
    "lat": 39.9042
  },
  "city": "北京",
  "startTime": "2024-04-06T14:00:00Z",
  "endTime": "2024-04-06T16:00:00Z",
  "maxParticipants": 4,
  "minParticipants": 2,
  "currentParticipants": 2,
  "fee": "场地费AA制，约20元/人",
  "tags": ["羽毛球", "运动"],
  "status": "ACTIVE",
  "publisher": {
    "id": "cuid...",
    "nickname": "发起者",
    "avatar": "https://...",
    "creditScore": 95
  },
  "participants": [
    {
      "id": "cuid...",
      "nickname": "参与者1",
      "avatar": "https://..."
    }
  ],
  "isApplied": false
}
```

#### 报名活动
```http
POST /api/activities/:activityId/apply
Authorization: Bearer {token}
Content-Type: application/json

{
  "remark": "我会带球拍"
}

Response 201:
{
  "message": "报名成功，等待发起者审核"
}
```

#### 审核报名
```http
PUT /api/activities/:activityId/applications/:applicationId
Authorization: Bearer {token}
Content-Type: application/json

{
  "action": "approve"  // or "reject"
}

Response 200:
{
  "message": "已通过该报名申请"
}
```

#### 取消活动
```http
DELETE /api/activities/:activityId
Authorization: Bearer {token}
Content-Type: application/json

{
  "reason": "临时有事"
}

Response 200:
{
  "message": "活动已取消，已通知参与者"
}
```

### 4.4 推荐模块

#### 获取推荐活动
```http
GET /api/recommendations/activities

Response 200:
{
  "reason": "基于您的兴趣和位置推荐",
  "activities": [...]
}
```

#### 获取推荐用户
```http
GET /api/recommendations/users

Response 200:
{
  "reason": "与您兴趣相似的用户",
  "users": [...]
}
```

### 4.5 评价模块

#### 提交评价
```http
POST /api/reviews
Authorization: Bearer {token}
Content-Type: application/json

{
  "activityId": "cuid...",
  "revieweeId": "cuid...",
  "rating": 5,
  "comment": "很棒的活动！"
}

Response 201:
{
  "message": "评价提交成功"
}
```

#### 获取用户评价列表
```http
GET /api/reviews/user/:userId

Response 200:
{
  "total": 20,
  "averageRating": 4.5,
  "reviews": [
    {
      "id": "cuid...",
      "rating": 5,
      "comment": "很棒！",
      "activity": {
        "id": "cuid...",
        "title": "羽毛球活动"
      },
      "reviewer": {
        "id": "cuid...",
        "nickname": "评价人"
      },
      "createdAt": "2024-04-01T10:00:00Z"
    }
  ]
}
```

### 4.6 举报模块

#### 提交举报
```http
POST /api/reports
Authorization: Bearer {token}
Content-Type: application/json

{
  "type": "NOSHOW",
  "reportedId": "cuid...",
  "activityId": "cuid...",
  "reason": "该用户报名后未参加且未提前告知"
}

Response 201:
{
  "message": "举报已提交，我们会尽快处理"
}
```

#### 获取举报列表
```http
GET /api/reports?status=PENDING
Authorization: Bearer {token}

Response 200:
{
  "total": 5,
  "reports": [...]
}
```

### 4.7 黑名单模块

#### 拉黑用户
```http
POST /api/blacklist
Authorization: Bearer {token}
Content-Type: application/json

{
  "blockedId": "cuid..."
}

Response 201:
{
  "message": "已加入黑名单"
}
```

#### 获取黑名单
```http
GET /api/blacklist
Authorization: Bearer {token}

Response 200:
{
  "users": [
    {
      "id": "cuid...",
      "nickname": "用户名",
      "avatar": "https://...",
      "blockedAt": "2024-04-01T10:00:00Z"
    }
  ]
}
```

#### 移除黑名单
```http
DELETE /api/blacklist/:blockedId
Authorization: Bearer {token}

Response 200:
{
  "message": "已移出黑名单"
}
```

---

## 5. 前端组件设计

### 5.1 页面结构

```
/app
├── /                # 首页
├── /activities      # 活动相关
│   ├── /            # 活动列表
│   └── /[id]        # 活动详情
├── /activity/create # 发布活动
├── /user
│   ├── /profile     # 个人资料
│   ├── /[id]        # 用户主页
│   └── /activities  # 我的活动
├── /chat            # 消息列表
├── /chat/[id]       # 聊天详情
├── /auth
│   ├── /login       # 登录
│   └── /register    # 注册
└── /api             # API路由
```

### 5.2 核心组件

#### ActivityCard - 活动卡片
```tsx
interface ActivityCardProps {
  activity: Activity;
  onApply?: () => void;
}
```

#### ActivityFilter - 活动筛选器
```tsx
interface ActivityFilterProps {
  onFilterChange: (filters: ActivityFilters) => void;
}
```

#### UserAvatar - 用户头像
```tsx
interface UserAvatarProps {
  user: User;
  size?: 'sm' | 'md' | 'lg';
  showCredit?: boolean;
}
```

#### MessageList - 消息列表
```tsx
interface MessageListProps {
  conversations: Conversation[];
  onSelect: (conversationId: string) => void;
}
```

#### ReviewForm - 评价表单
```tsx
interface ReviewFormProps {
  activityId: string;
  revieweeId: string;
  onSubmit: (review: Review) => void;
}
```

---

## 6. 状态管理方案

### 6.1 状态分类

| 状态类型 | 存储方案 | 说明 |
|---------|---------|------|
| 用户会话 | Cookies | JWT token + 用户信息 |
| UI状态 | Zustand | 全局UI状态（模态框、通知等） |
| 服务端数据 | TanStack Query | 自动缓存、重新验证 |
| 浏览器存储 | localStorage | 用户偏好设置 |

### 6.2 Zustand Store

```typescript
// store/useAuthStore.ts
interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

// store/useUIStore.ts
interface UIState {
  isSidebarOpen: boolean;
  currentModal: string | null;
  notifications: Notification[];
  toggleSidebar: () => void;
  openModal: (modal: string) => void;
  closeModal: () => void;
  addNotification: (notification: Notification) => void;
}
```

---

## 7. 第三方服务集成

### 7.1 融云IM集成

#### SDK初始化
```typescript
// lib/rongcloud.ts
import RongIMLib from '@rongcloud/imlib-v4';

const appKey = process.env.RONGCLOUD_APP_KEY;

export function initRongCloud() {
  RongIMLib.init({ appkey: appKey });
}

export async function getToken(userId: string) {
  // 调用融云服务器API获取Token
  const response = await fetch('/api/auth/rongcloud-token', {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });
  return response.json();
}

export function connect(token: string) {
  return RongIMLib.connect(token);
}
```

#### 服务端Token生成
```typescript
// app/api/auth/rongcloud-token/route.ts
import crypto from 'crypto';

export async function POST(request: Request) {
  const { userId } = await request.json();

  const nonce = crypto.randomBytes(8).toString('hex');
  const timestamp = Date.now();
  const signature = crypto
    .createHmac('sha1', RONGCLOUD_SECRET)
    .update(`${appId}${userId}${nonce}${timestamp}`)
    .digest('hex');

  const response = await fetch(`${RONGCLOUD_API}/user/getToken.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `userId=${userId}&name=${userId}&portraitUri=&nonce=${nonce}&timestamp=${timestamp}&signature=${signature}`,
  });

  return response.json();
}
```

### 7.2 高德地图集成

#### 地理编码
```typescript
// lib/amap.ts
export async function geocode(address: string, city: string) {
  const url = `https://restapi.amap.com/v3/geocode/geo?key=${AMAP_KEY}&address=${encodeURIComponent(address)}&city=${city}`;
  const response = await fetch(url);
  return response.json();
}

export async function regeocode(lng: number, lat: number) {
  const url = `https://restapi.amap.com/v3/geocode/regeo?key=${AMAP_KEY}&location=${lng},${lat}`;
  const response = await fetch(url);
  return response.json();
}

export async function nearbySearch(lng: number, lat: number, keywords: string) {
  const url = `https://restapi.amap.com/v5/place/around?key=${AMAP_KEY}&location=${lng},${lat}&keywords=${keywords}`;
  const response = await fetch(url);
  return response.json();
}
```

### 7.3 七牛云集成

#### 图片上传
```typescript
// lib/qiniu.ts
import qiniu from 'qiniu';

export function generateUploadToken() {
  const mac = new qiniu.auth.digest.Mac(QINIU_ACCESS_KEY, QINIU_SECRET_KEY);
  const putPolicy = new qiniu.rs.PutPolicy({
    scope: QINIU_BUCKET,
    expires: 3600,
    returnBody: '{"key":"$(key)","hash":"$(etag)","fsize":$(fsize)}'
  });
  return putPolicy.uploadToken(mac);
}

// app/api/upload/route.ts
export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get('file') as File;

  const token = generateUploadToken();
  const formData2 = new FormData();
  formData2.append('file', file);
  formData2.append('token', token);

  const response = await fetch(`${QINIU_UP_HOST}/put-b64`, {
    method: 'POST',
    body: formData2,
  });

  return response.json();
}
```

---

## 8. 信用分计算规则

### 8.1 初始规则

| 项目 | 分值变化 |
|------|---------|
| 初始分数 | 100 |
| 最低分数 | 0 |
| 最高分数 | 150 |

### 8.2 增减规则

| 行为 | 分值变化 | 条件 |
|------|---------|------|
| 成功完成活动 | +2 | 未爽约 |
| 被好评 | +1 | 获得4-5星评价 |
| 被中评 | 0 | 获得3星评价 |
| 被差评 | -2 | 获得1-2星评价 |
| 爽约 | -10 | 未参加且未提前告知 |
| 恶意爽约 | -20 | 爽约且被投诉成立 |
| 举报成立（被举报方） | -5 ~ -20 | 根据严重程度 |
| 恶意举报（举报方） | -10 | 恶意举报被驳回 |

### 8.3 限制规则

| 信用分 | 限制 |
|--------|------|
| 80-100 | 无限制 |
| 60-79 | 每天最多报名1个活动 |
| 40-59 | 禁止发布活动 |
| 0-39 | 禁止报名和发布活动 |

---

## 9. 安全机制

### 9.1 内容审核

```typescript
// lib/content-filter.ts
const SENSITIVE_KEYWORDS = ['加微信', '卖', '贷款', '诈骗'];

export function filterSensitiveContent(content: string): boolean {
  return !SENSITIVE_KEYWORDS.some(keyword =>
    content.toLowerCase().includes(keyword)
  );
}

export function maskSensitiveContent(content: string): string {
  let result = content;
  SENSITIVE_KEYWORDS.forEach(keyword => {
    result = result.replace(new RegExp(keyword, 'gi'), '***');
  });
  return result;
}
```

### 9.2 活动取消限制

```typescript
export function canCancelActivity(activity: Activity): boolean {
  const now = new Date();
  const startTime = new Date(activity.startTime);
  const hoursUntilStart = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60);

  // 活动开始前2小时内不能取消
  return hoursUntilStart > 2;
}

export async function cancelActivity(activityId: string, reason: string) {
  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    include: { applications: { include: { applicant: true } } }
  });

  if (!canCancelActivity(activity)) {
    throw new Error('活动开始前2小时内不能取消');
  }

  // 更新活动状态
  await prisma.activity.update({
    where: { id: activityId },
    data: {
      status: 'CANCELLED',
      cancelReason: reason,
      cancelTime: new Date()
    }
  });

  // 通知所有参与者
  activity.applications.forEach(app => {
    sendNotification(app.applicantId, {
      type: 'ACTIVITY_CANCELLED',
      activityId,
      title: activity.title,
      reason
    });
  });
}
```

---

## 10. 部署配置

### 10.1 环境变量

```env
# .env.local
DATABASE_URL="postgresql://user:pass@host:5432/database"
JWT_SECRET="your-jwt-secret"

# 融云
RONGCLOUD_APP_KEY="your-app-key"
RONGCLOUD_APP_SECRET="your-app-secret"

# 高德地图
AMAP_JS_KEY="your-js-key"
AMAP_WEB_SERVICE_KEY="your-web-service-key"

# 七牛云
QINIU_ACCESS_KEY="your-access-key"
QINIU_SECRET_KEY="your-secret-key"
QINIU_BUCKET="your-bucket"
QINIU_UP_HOST="https://up.qiniup.com"

# Vercel
NEXT_PUBLIC_BASE_URL="https://your-domain.vercel.app"
```

### 10.2 Vercel配置

```json
// vercel.json
{
  "env": {
    "DATABASE_URL": "@database-url",
    "JWT_SECRET": "@jwt-secret",
    "RONGCLOUD_APP_KEY": "@rongcloud-app-key",
    "RONGCLOUD_APP_SECRET": "@rongcloud-app-secret",
    "AMAP_JS_KEY": "@amap-js-key",
    "AMAP_WEB_SERVICE_KEY": "@amap-web-service-key",
    "QINIU_ACCESS_KEY": "@qiniu-access-key",
    "QINIU_SECRET_KEY": "@qiniu-secret-key",
    "QINIU_BUCKET": "@qiniu-bucket"
  }
}
```

---

## 11. 开发计划

### Phase 1: 项目初始化 (Day 1-2)

- [x] 创建Next.js项目
- [x] 配置TypeScript和Chakra UI
- [x] 设置Prisma和PostgreSQL
- [x] 创建数据库Schema
- [x] 实现用户认证系统（JWT）
- [x] 配置融云IM SDK

### Phase 2: 核心功能开发 (Day 3-6)

- [ ] 用户资料模块
- [ ] 活动发布与管理模块
- [ ] 活动浏览与筛选
- [ ] 报名审核流程
- [ ] 站内私信功能

### Phase 3: 辅助功能开发 (Day 7-9)

- [ ] 信用分系统
- [ ] 评价系统
- [ ] 举报与黑名单
- [ ] 推送通知
- [ ] 基础埋点

### Phase 4: 测试与部署 (Day 10-14)

- [ ] 功能测试
- [ ] 性能优化
- [ ] Vercel部署
- [ ] 生产环境验证

---

## 12. 附录

### 12.1 错误码

| 错误码 | 说明 |
|--------|------|
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 禁止访问 |
| 404 | 资源不存在 |
| 409 | 资源冲突 |
| 429 | 请求过于频繁 |
| 500 | 服务器错误 |

### 12.2 参考资料

- [Next.js文档](https://nextjs.org/docs)
- [Prisma文档](https://www.prisma.io/docs)
- [Chakra UI文档](https://chakra-ui.com/docs)
- [融云IM文档](https://docs.rongcloud.cn)
- [高德地图API](https://lbs.amap.com/api)
- [七牛云存储](https://developer.qiniu.com/kodo)

---

**文档版本**: 1.0
**最后更新**: 2026-03-29
