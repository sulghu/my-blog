/*
 Navicat Premium Dump SQL

 Source Server         : shop
 Source Server Type    : MySQL
 Source Server Version : 80045 (8.0.45)
 Source Host           : localhost:3306
 Source Schema         : blog_db

 Target Server Type    : MySQL
 Target Server Version : 80045 (8.0.45)
 File Encoding         : 65001

 Date: 13/04/2026 10:08:22
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for author_profile
-- ----------------------------
DROP TABLE IF EXISTS `author_profile`;
CREATE TABLE `author_profile`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `avatar_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '头像URL',
  `author_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '作者名称',
  `author_title` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '作者头衔',
  `bio` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '个人简介',
  `tech_stack` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '技术栈',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '邮箱',
  `location` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '所在地',
  `github_url` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'GitHub地址',
  `created_at` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '作者个人资料' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of author_profile
-- ----------------------------
INSERT INTO `author_profile` VALUES (1, '/uploads/2026/04/5d4d8198501a4ef8a35cb1c4ba125837.jpg', 'admin', '全栈开发者 / 写作者', '纯情男大', 'TypeScript,React,Vue,Node.js,Python,Tailwind CSS,PostgreSQL,Docker', '11111111111@qq.com', '中国', 'https://github.com', '2026-04-12 21:23:53', '2026-04-12 21:23:53');

-- ----------------------------
-- Table structure for post
-- ----------------------------
DROP TABLE IF EXISTS `post`;
CREATE TABLE `post`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `title` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '标题',
  `slug` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'URL 友好名',
  `summary` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '' COMMENT '摘要',
  `cover_image` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '' COMMENT '封面图 URL',
  `content` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Markdown 内容',
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'draft' COMMENT '状态：draft-草稿 published-已发布',
  `view_count` bigint NOT NULL DEFAULT 0 COMMENT '浏览量',
  `author_id` bigint NOT NULL COMMENT '作者 ID',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_slug`(`slug` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_author`(`author_id` ASC) USING BTREE,
  INDEX `idx_created`(`created_at` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 22 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '文章表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of post
-- ----------------------------
INSERT INTO `post` VALUES (1, 'string', 'string', 'string', 'string', 'string', 'draft', 140, 1, '2026-03-15 10:00:00', '2026-04-08 15:48:57');
INSERT INTO `post` VALUES (2, 'CSS 玻璃拟态设计指南', 'glassmorphism-design-guide', '深入解析 Glassmorphism 设计风格的实现原理、CSS 技巧和最佳实践。', '', '## 什么是玻璃拟态\n\nGlassmorphism（玻璃拟态）是一种 UI 设计趋势，核心特征是：\n\n- **半透明背景**（`backdrop-filter: blur()`）\n- **微妙的边框**（`border: 1px solid rgba(255,255,255,0.18)`）\n- **背景模糊效果**\n\n## CSS 实现\n\n```css\n.glass-card {\n  background: rgba(255, 255, 255, 0.05);\n  backdrop-filter: blur(20px);\n  -webkit-backdrop-filter: blur(20px);\n  border: 1px solid rgba(255, 255, 255, 0.1);\n  border-radius: 16px;\n}\n```\n\n## 暗色模式适配\n\n暗色模式下玻璃效果更加突出，适当降低透明度即可。\n\n## 性能注意事项\n\n`backdrop-filter` 在低端设备上可能影响性能，建议只在关键元素上使用。', 'published', 98, 1, '2026-03-20 14:30:00', '2026-04-08 15:48:57');
INSERT INTO `post` VALUES (3, 'Spring Boot 2.7 入门：RESTful API 实战', 'spring-boot-restful-api', '使用 Spring Boot 2.7 构建 RESTful API 的完整指南，包含 MyBatis-Plus 集成。', '', '## 项目搭建\n\n使用 Spring Initializr 快速创建项目，选择以下依赖：\n\n- Spring Web\n- MyBatis Framework\n- MySQL Driver\n- Lombok\n\n## 分层架构\n\n```\ncom.blog/\n├── controller/   # 接口层\n├── service/       # 业务逻辑层\n├── mapper/        # 数据访问层\n├── entity/        # 实体类\n├── dto/           # 数据传输对象\n└── common/        # 公共类\n```\n\n## 统一响应格式\n\n```java\npublic class R<T> {\n    private int code;\n    private String message;\n    private T data;\n}\n```\n\n## 全局异常处理\n\n使用 `@RestControllerAdvice` 统一处理异常，返回标准格式。\n\n## 总结\n\nSpring Boot 2.7 + MyBatis-Plus 的组合非常高效，适合快速构建后端 API 服务。', 'published', 86, 1, '2026-04-01 09:00:00', '2026-04-08 15:48:57');
INSERT INTO `post` VALUES (4, 'Docker Compose 部署全栈应用', 'docker-compose-fullstack', '使用 Docker Compose 一键部署前端 + 后端 + 数据库的完整方案。', '', '## Dockerfile\n\n### 前端（Nginx）\n\n```dockerfile\nFROM node:18-alpine AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:alpine\nCOPY --from=build /app/dist /usr/share/nginx/html\n```\n\n### 后端（Spring Boot）\n\n```dockerfile\nFROM openjdk:8-jdk-alpine\nCOPY target/app.jar app.jar\nEXPOSE 8080\nENTRYPOINT [\"java\", \"-jar\", \"app.jar\"]\n```\n\n## docker-compose.yml\n\n```yaml\nversion: \"3.8\"\nservices:\n  frontend:\n    build: ./app\n    ports: [\"80:80\"]\n  backend:\n    build: ./server\n    ports: [\"8080:8080\"]\n  mysql:\n    image: mysql:8.0\n    environment:\n      MYSQL_ROOT_PASSWORD: root\n      MYSQL_DATABASE: blog_db\n```\n\n## 启动\n\n```bash\ndocker-compose up -d\n```', 'published', 55, 1, '2026-04-05 16:00:00', '2026-04-08 15:48:57');
INSERT INTO `post` VALUES (5, '写代码这件小事', '写代码这件小事', '记录一些日常开发中的感悟和思考。', '', '## 关于坚持\n\n写代码这件事，最重要的不是天赋，而是坚持。\n\n每天进步一点点，回头看看已经走了很远。\n\n## 关于学习\n\n技术更新太快，与其追逐每一个新框架，不如打好基础。\n\n数据结构、算法、网络协议、操作系统——这些永远不会过时。\n\n## 关于分享\n\n写博客是最好的学习方式之一。把学到的东西用自己的话写出来，才是真正理解了。\n\n> \"教是最好的学。\"', 'published', 44, 1, '2026-04-07 20:00:00', '2026-04-08 15:48:57');
INSERT INTO `post` VALUES (6, 'MyBatis-Plus 代码生成器配置', 'mybatis-plus-generator', '配置 MyBatis-Plus 代码生成器，自动生成 Entity、Mapper、Service 层代码。', '', '## 依赖\n\n```xml\n<dependency>\n    <groupId>com.baomidou</groupId>\n    <artifactId>mybatis-plus-generator</artifactId>\n    <version>3.5.3.1</version>\n</dependency>\n```\n\n## 代码生成\n\n```java\nAutoGenerator generator = new AutoGenerator(dataSourceConfig);\ngenerator.setGlobalConfig(globalConfig);\ngenerator.setPackageInfo(packageConfig);\ngenerator.setStrategy(strategyConfig);\ngenerator.execute();\n```\n\n## 自定义模板\n\n可以修改 Freemarker 模板来定制生成的代码风格。\n![图片.png](/uploads/2026/04/7719ded0931444d2b13758f6639ef086.png)\n', 'published', 30, 1, '2026-04-08 11:00:00', '2026-04-08 15:48:57');
INSERT INTO `post` VALUES (7, 'React Hooks ', 'react-hooks-best-practices', '深入探讨 React Hooks 的使用模式和常见陷阱，帮助你写出更优雅的组件代码。', '/uploads/react-hooks.jpg', '# React Hooks 最佳实践\n\n## useState 的正确姿势\n\nuseState 是最常用的 Hook，但很多人用错了。\n\n```jsx\nconst [count, setCount] = useState(0);\n```\n\n## useEffect 的依赖陷阱\n\nuseEffect 的依赖数组是声明式的，不要试图欺骗它。\n\n## 自定义 Hook 抽象\n\n好的自定义 Hook 应该是可复用的逻辑单元。', 'draft', 135, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (8, 'TypeScript 泛型完全指南', 'typescript-generics-guide', '从基础到高级，全面掌握 TypeScript 泛型的使用方法。', '/uploads/ts-generics.jpg', '# TypeScript 泛型完全指南\n\n## 什么是泛型\n\n泛型是 TypeScript 最强大的特性之一。\n\n```typescript\nfunction identity<T>(arg: T): T {\n  return arg;\n}\n```\n\n## 约束泛型\n\n使用 extends 关键字约束泛型参数。', 'published', 256, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (9, 'Tailwind CSS 3.0 新特性解析', 'tailwind-css-3-new-features', 'Tailwind CSS 3.0 带来了哪些令人兴奋的新特性？', '/uploads/tailwind3.jpg', '# Tailwind CSS 3.0 新特性\n\n## JIT 模式成为默认\n\nTailwind 3.0 中 JIT 模式成为默认编译模式。\n\n## 新的颜色系统\n\n基于 OKLCH 的颜色空间带来了更均匀的颜色过渡。', 'published', 89, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (10, 'Node.js 性能优化实战', 'nodejs-performance-optimization', '从事件循环到内存管理，全面提升 Node.js 应用性能。', '/uploads/nodejs-perf.jpg', '# Node.js 性能优化实战\n\n## 理解事件循环\n\n事件循环是 Node.js 的核心机制。\n\n## 内存泄漏排查\n\n使用 heapdump 和 Chrome DevTools 排查内存问题。', 'published', 316, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (11, 'Git 工作流最佳实践', 'git-workflow-best-practices', '从 commit 规范到分支策略，构建高效的团队协作流程。', '/uploads/git-workflow.jpg', '# Git 工作流最佳实践\n\n## Commit 规范\n\n使用 Conventional Commits 规范化提交信息。\n\n## 分支策略\n\nGit Flow vs Trunk Based，选择适合你的策略。', 'published', 175, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (12, 'Vite 构建工具深度解析', 'vite-build-tool-deep-dive', '为什么 Vite 比 webpack 快？深入理解其底层原理和插件机制。', '/uploads/vite.jpg', '# Vite 构建工具深度解析\n\n## 为什么选择 Vite\n\n基于原生 ESM 的开发服务器，毫秒级启动。\n\n## 插件系统\n\nRollup 插件兼容的插件架构，生态丰富。', 'published', 205, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (13, 'MySQL 索引优化指南', 'mysql-index-optimization', '掌握 B+ 树索引原理，写出高效的 SQL 查询。', '/uploads/mysql-index.jpg', '# MySQL 索引优化指南\n\n## B+ 树索引\n\nInnoDB 使用 B+ 树作为索引数据结构。\n\n## EXPLAIN 分析\n\n学会用 EXPLAIN 分析查询执行计划。', 'published', 449, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (14, 'Redis 缓存策略实战', 'redis-cache-strategies', '从缓存穿透到缓存雪崩，全面掌握 Redis 缓存设计方案。', '/uploads/redis.jpg', '# Redis 缓存策略实战\n\n## 缓存穿透\n\n使用布隆过滤器防止缓存穿透。\n\n## 缓存击穿\n\n互斥锁与热点数据预热策略。', 'published', 572, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (15, '前端错误监控方案', 'frontend-error-monitoring', '从错误捕获到上报，构建完整的前端监控体系。', '/uploads/error-monitor.jpg', '# 前端错误监控方案\n\n## 错误捕获\n\nwindow.onerror、Promise rejection、框架错误边界。\n\n## 上报策略\n\n批量上报、采样率控制、Source Map 还原。', 'published', 138, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (16, '微服务架构设计思考', 'microservice-architecture-thoughts', '从单体到微服务的演进路径，以及常见的架构陷阱。', '/uploads/microservice.jpg', '# 微服务架构设计思考\n\n## 何时拆分\n\n不是所有系统都适合微服务。\n\n## 服务间通信\n\n同步 REST vs 异步消息队列的选择。', 'published', 294, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (17, 'CSS Grid 布局完全指南', 'css-grid-layout-guide', '用 CSS Grid 轻松实现各种复杂布局，告别 float 和 flexbox 的局限。', '/uploads/css-grid.jpg', '# CSS Grid 布局完全指南\n\n## Grid 基础\n\n定义网格容器和网格项。\n\n## 高级用法\n\n命名网格线、grid-area 布局、auto-fill/auto-fit。', 'published', 201, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (18, 'Linux 服务器运维笔记', 'linux-server-ops-notes', '日常服务器运维中的常用命令和排障思路。', '/uploads/linux-ops.jpg', '# Linux 服务器运维笔记\n\n## 常用命令\n\n磁盘、网络、进程管理的一行命令。\n\n## 排障思路\n\n从日志入手，缩小问题范围。', 'published', 356, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (19, 'Web 安全防护清单', 'web-security-checklist', 'XSS、CSRF、SQL 注入——前端开发者必知的安全防护知识。', '/uploads/web-security.jpg', '# Web 安全防护清单\n\n## XSS 防护\n\n输入过滤、输出编码、CSP 策略。\n\n## CSRF 防护\n\nToken 验证、SameSite Cookie。', 'published', 412, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (20, '设计模式在前端的应用', 'design-patterns-in-frontend', '用 TypeScript 实现常用的设计模式，提升代码质量和可维护性。', '/uploads/design-patterns.jpg', '# 设计模式在前端的应用\n\n## 观察者模式\n\n事件系统、响应式数据的基础。\n\n## 策略模式\n\n表单验证、排序算法的灵活切换。', 'published', 167, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');
INSERT INTO `post` VALUES (21, 'Docker 入门到实践', 'docker-getting-started', '从容器概念到 Dockerfile 编写，快速上手 Docker。', '/uploads/docker.jpg', '# Docker 入门到实践\n\n## 核心概念\n\n镜像、容器、Dockerfile、Docker Compose。\n\n## 最佳实践\n\n多阶段构建、镜像体积优化。', 'published', 524, 1, '2026-04-12 12:45:10', '2026-04-12 12:45:10');

-- ----------------------------
-- Table structure for post_tag
-- ----------------------------
DROP TABLE IF EXISTS `post_tag`;
CREATE TABLE `post_tag`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `post_id` bigint NOT NULL COMMENT '文章 ID',
  `tag_id` bigint NOT NULL COMMENT '标签 ID',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_post_tag`(`post_id` ASC, `tag_id` ASC) USING BTREE,
  INDEX `idx_tag`(`tag_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 25 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '文章-标签关联表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of post_tag
-- ----------------------------
INSERT INTO `post_tag` VALUES (24, 1, 0);
INSERT INTO `post_tag` VALUES (4, 2, 4);
INSERT INTO `post_tag` VALUES (5, 3, 5);
INSERT INTO `post_tag` VALUES (6, 3, 6);
INSERT INTO `post_tag` VALUES (8, 4, 5);
INSERT INTO `post_tag` VALUES (9, 4, 6);
INSERT INTO `post_tag` VALUES (7, 4, 7);
INSERT INTO `post_tag` VALUES (14, 5, 8);
INSERT INTO `post_tag` VALUES (21, 6, 5);
INSERT INTO `post_tag` VALUES (22, 6, 6);
INSERT INTO `post_tag` VALUES (23, 6, 9);

-- ----------------------------
-- Table structure for site_setting
-- ----------------------------
DROP TABLE IF EXISTS `site_setting`;
CREATE TABLE `site_setting`  (
  `setting_key` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `setting_value` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `created_at` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of site_setting
-- ----------------------------
INSERT INTO `site_setting` VALUES ('footerText', '© 2026', '2026-04-09 22:37:15', '2026-04-13 10:07:11');
INSERT INTO `site_setting` VALUES ('heroSubtitle', '生活如同一行行代码，充满了逻辑与未知的变量。“码上笔记”是我在数字世界里搭建的一方小天地，用来安放那些稍纵即逝的思绪与感动。', '2026-04-12 21:58:28', '2026-04-13 10:07:11');
INSERT INTO `site_setting` VALUES ('heroTitle', 'Hello World', '2026-04-12 21:58:28', '2026-04-13 10:07:11');
INSERT INTO `site_setting` VALUES ('loginLockMinutes', '5', '2026-04-12 22:49:13', '2026-04-12 22:49:13');
INSERT INTO `site_setting` VALUES ('loginMaxAttempts', '5', '2026-04-12 22:49:13', '2026-04-12 22:49:13');
INSERT INTO `site_setting` VALUES ('siteLogo', '/uploads/2026/04/6f526accef40467b8d1ac77f81bf8f73.jpg', '2026-04-09 21:57:25', '2026-04-13 10:07:11');
INSERT INTO `site_setting` VALUES ('siteName', '码上笔记', '2026-04-09 21:57:25', '2026-04-13 10:07:11');

-- ----------------------------
-- Table structure for tag
-- ----------------------------
DROP TABLE IF EXISTS `tag`;
CREATE TABLE `tag`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '标签名称',
  `slug` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'URL 友好名',
  `description` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '' COMMENT '标签描述',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_slug`(`slug` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 15 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '标签表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of tag
-- ----------------------------
INSERT INTO `tag` VALUES (1, 'JavaScript', 'javascript', '前端核心语言', '2026-04-08 15:48:57', '2026-04-08 15:48:57');
INSERT INTO `tag` VALUES (2, 'React', 'react', 'React 生态', '2026-04-08 15:48:57', '2026-04-08 15:48:57');
INSERT INTO `tag` VALUES (3, 'TypeScript', 'typescript', '类型安全的 JavaScript', '2026-04-08 15:48:57', '2026-04-08 15:48:57');
INSERT INTO `tag` VALUES (4, 'CSS', 'css', '样式与布局', '2026-04-08 15:48:57', '2026-04-08 15:48:57');
INSERT INTO `tag` VALUES (5, 'Spring Boot', 'spring-boot', 'Java 后端框架', '2026-04-08 15:48:57', '2026-04-08 15:48:57');
INSERT INTO `tag` VALUES (6, 'MySQL', 'mysql', '关系型数据库', '2026-04-08 15:48:57', '2026-04-08 15:48:57');
INSERT INTO `tag` VALUES (7, 'Docker', 'docker', '容器化部署', '2026-04-08 15:48:57', '2026-04-08 15:48:57');
INSERT INTO `tag` VALUES (8, '随笔', 'essay', '生活与技术感悟', '2026-04-08 15:48:57', '2026-04-08 15:48:57');
INSERT INTO `tag` VALUES (9, 'java', '开发', '', '2026-04-08 17:05:46', '2026-04-08 17:05:46');

-- ----------------------------
-- Table structure for user
-- ----------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '用户名',
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '密码（BCrypt 加密）',
  `nickname` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '' COMMENT '昵称',
  `avatar` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '' COMMENT '头像 URL',
  `role` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'admin' COMMENT '角色：admin',
  `status` tinyint NOT NULL DEFAULT 1 COMMENT '状态：1-启用 0-禁用',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_username`(`username` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '用户表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user
-- ----------------------------
INSERT INTO `user` VALUES (1, 'admin', '$2a$10$UWsdMxndNmS0YYEvgWcryO.Ms/3BLGFMrGGyYfh4S0KbmH92OWUye', 'admin', '/uploads/2026/04/5d4d8198501a4ef8a35cb1c4ba125837.jpg', 'admin', 1, '2026-04-08 15:48:57', '2026-04-08 16:53:24');

SET FOREIGN_KEY_CHECKS = 1;
