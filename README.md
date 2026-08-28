# Dental Staffing Platform

面向牙科诊所与临时医疗人员的招聘撮合平台。求职者可以创建个人档案、上传简历、申请资质认证并浏览班次；诊所可以发布岗位、筛选候选人、发起双向意向匹配；双方在匹配成功后进入限时协商，通过实时消息沟通并最终确认是否接单。管理员负责审核资质、管理用户与系统配置。

## 功能概览

| 角色 | 主要能力 |
|------|----------|
| **求职者 (Regular)** | 注册/登录、个人资料与简历管理、岗位资质申请、浏览岗位、表达意向、接收邀请、参与限时协商、查看已接班次 |
| **诊所 (Business)** | 注册/登录、企业资料管理、发布与管理岗位、查看候选人、表达双向意向、发起协商、管理招聘流程 |
| **管理员 (Admin)** | 用户/企业审核与封禁、岗位类型管理、资质审核、系统参数配置（协商窗口、岗位开始窗口等） |

### 核心业务流程

1. **注册与激活** — 求职者或诊所注册账号，通过邮件链接激活账户。
2. **资质认证** — 求职者针对特定岗位类型提交资质材料，管理员审核通过后方可申请对应岗位。
3. **岗位发布与浏览** — 已认证诊所发布临时班次；具备资质的求职者浏览并表达兴趣。
4. **双向意向匹配** — 求职者与诊所双方均表示感兴趣后，可进入协商阶段。
5. **实时协商** — 通过 WebSocket 进行限时消息沟通，双方做出接受/拒绝决定，完成撮合。

## 技术栈

### 前端 (`frontend/`)

| 技术 | 用途 |
|------|------|
| [React 19](https://react.dev/) | UI 框架 |
| [React Router 7](https://reactrouter.com/) | 客户端路由与多角色布局 |
| [Vite 8](https://vite.dev/) | 构建工具与开发服务器 |
| [Socket.IO Client](https://socket.io/) | 协商页实时消息 |
| Context API | 全局认证状态 (`AuthContext`) |

### 后端 (`backend/`)

| 技术 | 用途 |
|------|------|
| [Node.js](https://nodejs.org/) + [Express 4](https://expressjs.com/) | REST API 服务 |
| [Prisma 6](https://www.prisma.io/) | ORM 与数据库迁移 |
| [SQLite](https://www.sqlite.org/) | 本地关系型数据库 |
| [JWT](https://jwt.io/) (`jsonwebtoken` / `express-jwt`) | 无状态身份认证 |
| [bcrypt](https://github.com/kelektiv/node.bcrypt.js) | 密码哈希 |
| [Socket.IO](https://socket.io/) | 协商实时通信 |
| [Multer](https://github.com/expressjs/multer) | 头像、简历、资质文件上传 |
| [CORS](https://github.com/expressjs/cors) | 跨域配置 |

## 系统架构

```mermaid
flowchart TB
    subgraph Client["浏览器 (React SPA)"]
        direction TB
        Pages["页面组件<br/>Landing / Jobs / Negotiation / Admin ..."]
        AuthCtx["AuthContext<br/>JWT 令牌管理"]
        ApiUtil["api.js<br/>REST 请求封装"]
        SocketUtil["socket.js<br/>WebSocket 客户端"]
        Pages --> AuthCtx
        Pages --> ApiUtil
        Pages --> SocketUtil
    end

    subgraph Server["Node.js 后端"]
        direction TB
        Express["Express App<br/>REST API + 静态文件"]
        JWT["jwtAuth 中间件"]
        SocketIO["Socket.IO Server<br/>协商消息广播"]
        Uploads["uploads/<br/>头像 / 简历 / 资质文档"]
        Express --> JWT
        Express --> Uploads
    end

    subgraph Data["数据层"]
        Prisma["Prisma Client"]
        SQLite[("SQLite<br/>dev.db")]
        Prisma --> SQLite
    end

    ApiUtil -->|"HTTP REST<br/>Authorization: Bearer"| Express
    SocketUtil -->|"WebSocket<br/>auth.token"| SocketIO
    Express --> Prisma
    SocketIO --> Prisma
    Client -->|"GET /uploads/*"| Uploads
```

### 架构说明

- **前后端分离**：前端为 Vite 驱动的单页应用（默认 `http://localhost:5173`），后端提供 REST API（默认 `http://localhost:3000`）。
- **认证机制**：登录后获取 JWT，前端存入 `localStorage`，后续请求通过 `Authorization` 头携带；Socket.IO 连接时通过 `handshake.auth.token` 鉴权。
- **多角色路由**：前端按 `/user`、`/business`、`/admin` 划分三套布局，后端通过 JWT 中的账户 ID 与数据库 `Role` 枚举区分权限。
- **实时协商**：协商消息不落库，由 Socket.IO 按 `negotiation:{id}` 房间广播；协商状态与决策结果持久化在数据库 `Negotiation` 表中。
- **文件存储**：用户头像、简历 PDF、资质文档通过 Multer 写入 `backend/uploads/`，由 Express 静态服务对外提供访问。

### 数据模型关系

```mermaid
erDiagram
    Account ||--o| Regular : "role=regular"
    Account ||--o| Business : "role=business"
    Account ||--o| Admin : "role=admin"
    Regular ||--o{ Qualification : "申请"
    PositionType ||--o{ Qualification : "对应"
    PositionType ||--o{ Job : "岗位类型"
    Business ||--o{ Job : "发布"
    Regular ||--o{ Job : "接单 worker"
    Job ||--o{ Interest : "意向"
    Regular ||--o{ Interest : "候选人"
    Business ||--o{ Interest : "企业"
    Interest ||--o| Negotiation : "协商"
    Job ||--o{ Negotiation : "关联"
```

## 项目结构

```
DentalStaffingPlatform/
├── backend/
│   ├── middleware/
│   │   └── jwtAuth.js          # JWT 验证中间件
│   ├── prisma/
│   │   ├── schema.prisma       # 数据模型定义
│   │   ├── seed.js             # 种子数据
│   │   └── dev.db              # SQLite 数据库（运行后生成）
│   ├── src/
│   │   ├── app.js              # REST 路由与业务逻辑
│   │   ├── index.js            # Express + CORS + 静态文件 + Socket 挂载
│   │   ├── server.js           # 服务启动入口
│   │   └── socket.js           # Socket.IO 协商消息处理
│   └── uploads/                # 上传文件目录
└── frontend/
    ├── src/
    │   ├── components/         # 公共与布局组件
    │   ├── contexts/           # AuthContext
    │   ├── pages/              # 各角色页面
    │   └── utils/              # api.js, socket.js
    └── public/
```

## 快速开始

### 环境要求

- Node.js 18+
- npm

### 1. 启动后端

```bash
cd backend
npm install
npx prisma migrate dev    # 初始化数据库
npm run seed              # 可选：填充测试数据
npm start                 # 默认监听 http://localhost:3000
```

### 2. 启动前端

```bash
cd frontend
npm install
npm run dev               # 默认 http://localhost:5173
```

### 环境变量

后端可通过 `.env` 配置（可选）：

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | `3000` | API 服务端口 |
| `FRONTEND_URL` | `http://localhost:5173` | CORS 允许的前端地址 |

前端可通过 `.env` 配置（可选）：

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `VITE_API_BASE_URL` | `http://localhost:3000` | 后端 API 地址 |

### 种子数据

运行 `npm run seed` 后会创建测试账户（密码均为 `123123`），包括普通用户、企业与管理员账号，便于本地开发与演示。

## 设计参考

- UI 设计风格参考 [Figma 品牌指南](https://www.figma.com/site/EUoC7OrZ0mJIauPFVepRrW/Straightforward-Brand-Guidelines--Community-?node-id=0-1)
- 头像使用 [DiceBear](https://www.dicebear.com/) 生成

## 许可证

ISC
