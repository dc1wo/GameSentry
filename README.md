# GameSentry / 游哨

多游戏信息聚合与抽卡规划平台（《明日方舟》《明日方舟：终末地》）。

## 项目结构

```
GameSentry/
├── docs/                          # 需求、规范与设计文档
│   ├── 需求文档.md
│   ├── rules/                     # 数据库/API 设计规范
│   └── design/                    # 功能模块、架构、调研、数据库、API、评审文档
├── frontend/
│   ├── user-web/                  # 普通用户端 SPA（Vue 3 + TS + Vite + Element Plus）
│   ├── admin-web/                 # 管理平台 SPA（Vue 3 + TS + Vite + Element Plus）
│   └── shared/                    # 跨应用共享类型与工具
├── backend/                       # 后端模块化单体（Java 21 + Spring Boot 3）
│   └── src/main/java/com/gamesentry/
│       ├── common/                # 统一响应、错误码、异常处理、分页
│       ├── config/                # MyBatis-Plus、Redis、MinIO、JWT、OpenAPI 配置
│       ├── security/              # 双端 JWT 认证、身份上下文
│       ├── infrastructure/        # 外部适配器（gameapi/collector/llm/mail/storage）
│       ├── modules/               # 15 个业务模块（web/application/domain/repository）
│       └── job/                   # 定时任务
├── deploy/
│   ├── docker-compose.yml         # MySQL 8 + Redis 7 + MinIO 一键部署
│   └── .env.example               # 环境变量示例
└── prototype/                     # 静态交互原型（仅作参考）
```

## 环境要求

| 组件    | 版本       | 说明                                      |
| ------- | ---------- | ----------------------------------------- |
| JDK     | 21 LTS     | 后端编译运行（Maven 编译目标 release 21） |
| Maven   | 3.6.3+     | 后端构建                                  |
| Node.js | 18+        | 前端构建（已验证 v26）                    |
| Docker  | Compose v2 | 基础设施部署                              |

## 快速开始

### 1. 启动基础设施（MySQL + Redis + MinIO）

```bash
docker compose -f deploy/docker-compose.yml up -d
```

默认端口（仅绑定 127.0.0.1）：

| 服务         | 端口 | 默认账号          | 默认密码                                   |
| ------------ | ---- | ----------------- | ------------------------------------------ |
| MySQL        | 3306 | root / gamesentry | gamesentry_root_dev / gamesentry_mysql_dev |
| Redis        | 6379 | —                 | gamesentry_redis_dev                       |
| MinIO API    | 9000 | gamesentry        | gamesentry_minio_dev                       |
| MinIO 控制台 | 9001 | gamesentry        | gamesentry_minio_dev                       |

生产环境请复制 `deploy/.env.example` 为 `deploy/.env` 并替换密码。

### 2. 启动后端

```bash
cd backend
mvn spring-boot:run
```

首次启动时 Flyway 自动执行 `src/main/resources/db/migration/V1__init_schema.sql` 建表（34 张表）。

配置项通过环境变量覆盖（见 `backend/src/main/resources/application.yml`）：

| 环境变量                                                                         | 默认值                                                                       | 说明                         |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------- |
| `MYSQL_HOST` / `MYSQL_PORT` / `MYSQL_DATABASE` / `MYSQL_USER` / `MYSQL_PASSWORD` | 127.0.0.1 / 3306 / gamesentry / gamesentry / gamesentry_mysql_dev            | 数据库连接                   |
| `REDIS_HOST` / `REDIS_PORT` / `REDIS_PASSWORD`                                   | 127.0.0.1 / 6379 / gamesentry_redis_dev                                      | Redis 连接                   |
| `MINIO_ENDPOINT` / `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD` / `MINIO_BUCKET`    | http://127.0.0.1:9000 / gamesentry / gamesentry_minio_dev / gamesentry-files | MinIO 对象存储               |
| `JWT_SECRET`                                                                     | 开发默认值                                                                   | JWT 签名密钥（生产必须替换） |
| `SERVER_PORT`                                                                    | 8080                                                                         | 后端服务端口                 |

### 3. 启动前端

```bash
# 用户端（端口 5173）
cd frontend/user-web
npm install
npm run dev

# 管理端（端口 5174）
cd frontend/admin-web
npm install
npm run dev
```

开发期前端通过 Vite 代理访问后端 `http://127.0.0.1:8080`。

## 开发规范

- 后端遵循 `CLAUDE.md` 第 5 节 Java 后端开发规范；数据库操作使用 MyBatis-Plus，禁止物理外键。
- 前端遵循 `CLAUDE.md` 第 6 节 Vue3 前端开发规范；接口调用统一封装在 `src/api/client.ts`。
- API 契约遵循 [docs/rules/api-rules.md](docs/rules/api-rules.md) 与 [docs/design/07.API接口设计.md](docs/design/07.API接口设计.md)。
- 数据库规范遵循 [docs/rules/database-rules.md](docs/rules/database-rules.md) 与 [docs/design/06.数据库设计.md](docs/design/06.数据库设计.md)。

## 设计文档

| 文档                                                                     | 内容                       |
| ------------------------------------------------------------------------ | -------------------------- |
| [docs/需求文档.md](docs/需求文档.md)                                     | 产品需求（v1.12）          |
| [docs/design/01.功能模块梳理.md](docs/design/01.功能模块梳理.md)         | 功能模块划分（M01~M15）    |
| [docs/design/02.整体架构设计.md](docs/design/02.整体架构设计.md)         | 技术选型与架构             |
| [docs/design/06.数据库设计.md](docs/design/06.数据库设计.md)             | 数据库表结构（34 张表）    |
| [docs/design/07.API接口设计.md](docs/design/07.API接口设计.md)           | API 接口契约（123 个接口） |
| [docs/design/08.设计方案评审结果.md](docs/design/08.设计方案评审结果.md) | 设计评审结论               |
