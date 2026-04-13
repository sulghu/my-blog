# My Blog

一个基于 **React + Spring Boot** 的全栈个人博客系统，支持文章管理、标签分类、Markdown 编辑、JWT 认证等功能。

## 技术栈

### 前台 (`app/`)
- React 19 + TypeScript + Vite 7
- Tailwind CSS 3 + shadcn/ui
- React Router v7
- React Markdown + Highlight.js（代码高亮）

### 管理后台 (`admin/`)
- React 19 + TypeScript + Vite 7
- Tailwind CSS 3 + shadcn/ui
- Axios + React Router v7
- @uiw/react-md-editor（Markdown 编辑器）
- Recharts（数据图表）

### 后端 (`server/`)
- Spring Boot 2.7.18 + Java 8
- Spring Security + JWT（无状态认证）
- MyBatis-Plus 3.5.5
- MySQL 8.0
- SpringDoc OpenAPI 3.0（Swagger）

## 项目结构

```
blog/
├── app/                    # 博客前台
│   ├── components/         # 公共组件 + shadcn/ui
│   ├── hooks/              # 自定义 Hooks
│   ├── pages/              # 页面组件
│   ├── services/           # API 请求
│   └── lib/                # 工具函数
├── admin/                  # 管理后台
│   ├── components/         # 布局 + shadcn/ui
│   ├── pages/              # 页面（Dashboard/Posts/Tags/Settings）
│   ├── api/                # API 请求封装
│   ├── hooks/              # 认证 Hook
│   └── types/              # TypeScript 类型
├── server/                 # Spring Boot 后端
│   ├── src/main/java/com/blog/
│   │   ├── config/         # 安全/CORS/Swagger 配置
│   │   ├── controller/     # REST 控制器
│   │   ├── dto/            # 数据传输对象
│   │   ├── entity/         # 数据库实体
│   │   ├── mapper/         # MyBatis Mapper
│   │   ├── security/       # JWT 过滤器/认证
│   │   ├── service/        # 业务逻辑
│   │   ├── utils/          # 工具类
│   │   └── vo/             # 视图对象
│   └── src/main/resources/
│       ├── db/             # 数据库脚本
│       └── mapper/         # MyBatis XML
└── docs/                   # 项目文档
```

## 快速开始

### 环境要求

- Node.js 18+
- Java 8 (JDK 1.8)
- MySQL 8.0
- Maven 3.6+

### 1. 数据库初始化

```bash
mysql -u root -p < server/src/main/resources/db/schema.sql
mysql -u root -p < server/src/main/resources/db/seed.sql
```

### 2. 配置后端

复制环境变量模板并修改：

```bash
cd server
cp .env.example .env
```

编辑 `.env` 填写实际配置：

```env
DB_URL=jdbc:mysql://localhost:3306/blog_db?useSSL=false&characterEncoding=UTF-8&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
DB_USERNAME=root
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret_key_at_least_32_chars
UPLOAD_PATH=./uploads/
```

### 3. 启动后端

```bash
cd server
mvn spring-boot:run
```

后端运行在 http://localhost:8080

API 文档：http://localhost:8080/swagger-ui.html

### 4. 启动前台

```bash
cd app
npm install
npm run dev
```

前台运行在 http://localhost:5173

### 5. 启动管理后台

```bash
cd admin
npm install
npm run dev
```

管理后台运行在 http://localhost:5174

默认账号：`admin` / `admin123`

## API 概览

| 模块 | 公开接口 | 管理接口 |
|------|----------|----------|
| 文章 | `GET /api/posts` | `POST/PUT/DELETE /api/admin/posts` |
| 标签 | `GET /api/tags` | `POST/PUT/DELETE /api/admin/tags` |
| 认证 | `POST /api/auth/login` | - |
| 站点设置 | `GET /api/site-settings` | `PUT /api/admin/site-settings` |
| 作者资料 | `GET /api/author-profile` | `PUT /api/admin/author-profile` |
| 账号管理 | - | `PUT /api/admin/account` |

管理接口需在请求头携带 `Authorization: Bearer <token>`。

## 数据库表

| 表名 | 说明 |
|------|------|
| `user` | 用户（管理员） |
| `post` | 文章 |
| `tag` | 标签 |
| `post_tag` | 文章-标签关联 |
| `site_setting` | 站点配置（KV） |
| `author_profile` | 作者资料（单行） |

## 功能特性

- **文章管理** — Markdown 编辑、草稿/发布、封面图上传、浏览统计
- **标签系统** — 多标签关联、文章聚合
- **JWT 认证** — 无状态 Token、24 小时过期、登录限流
- **站点配置** — 站点名、Logo、页脚文字在线修改
- **作者资料** — 头像、简介、社交链接管理
- **代码高亮** — Highlight.js 支持多种语言
- **响应式设计** — 适配桌面和移动端

## 构建

```bash
# 前台
cd app && npm run build

# 管理后台
cd admin && npm run build

# 后端
cd server && mvn clean package -DskipTests
```

## License

MIT
