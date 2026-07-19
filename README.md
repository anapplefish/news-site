# 孕迹（Yunji）

一个面向生育女性的数字记录与互助支持平台，提供生育日志、情绪与身体状态记录、社区交流以及权威信息导航等功能。

> A full-stack digital journal and mutual-support platform for pregnancy and postpartum experiences.

## 主要功能

- **数字生育日志**：记录孕期与产后经历，并可选择公开分享
- **个人状态记录**：保存情绪、体重、血压、胎动、睡眠等信息
- **习惯打卡**：按日期记录个人打卡项目
- **互助社区**：发布话题、回复、点赞，也支持匿名表达
- **情感明信片**：匿名发布简短心声，形成温柔回应墙
- **信息中心**：按生育阶段检索来自权威机构的资料
- **账号系统**：基于 JWT 的注册、登录与个人资料管理

## 技术栈

- 前端：React 19、React Router、Axios、Day.js、Vite
- 后端：Node.js、Express、better-sqlite3
- 认证：JSON Web Token（JWT）
- 数据库：SQLite

## 项目结构

```text
news-site/
├── frontend/        # React 单页应用
│   └── src/
│       ├── api/     # API 请求封装
│       ├── components/
│       ├── context/ # 登录状态
│       └── pages/   # 日志、社区、论坛、信息中心等页面
└── backend/
    ├── server.js    # Express 服务与 REST API
    └── db.js        # SQLite 表结构及示例数据初始化
```

## 本地运行

需要安装 Node.js 和 npm。分别启动后端与前端：

### 1. 启动后端

```bash
cd backend
npm install
npm start
```

后端默认运行在 `http://localhost:3001`。首次启动会自动创建 SQLite 数据库、数据表和示例数据。

### 2. 启动前端

另开一个终端：

```bash
cd frontend
npm install
npm run dev
```

按终端提示访问 Vite 开发服务器（通常为 `http://localhost:5173`）。

首次初始化后的示例账号为：

- 用户名：`demo`
- 密码：`demo123`

## 环境变量

后端支持以下环境变量：

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `PORT` | 后端端口 | `3001` |
| `JWT_SECRET` | JWT 签名密钥 | 仅用于本地开发的内置值 |
| `CORS_ORIGIN` | 允许访问后端的前端来源；多个来源用逗号分隔 | 允许任意来源 |

前端可在 `frontend/.env` 中配置：

```dotenv
VITE_API_BASE_URL=http://localhost:3001/api
```

## 安全说明

本仓库适合课程展示与本地开发。公开部署前，请务必设置高强度 `JWT_SECRET`、限制 `CORS_ORIGIN`，并妥善保护数据库文件及用户数据。平台中的健康信息导航不能替代专业医疗建议。
