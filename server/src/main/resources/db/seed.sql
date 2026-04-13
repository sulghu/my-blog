-- =============================================
-- Blog Seed Data
-- 密码：admin123（BCrypt 加密）
-- =============================================

USE blog_db;

-- 管理员（密码：admin123）
INSERT INTO `user` (`id`, `username`, `password`, `nickname`, `avatar`, `role`)
VALUES (1, 'admin', '$2a$10$EqKcp1WFKyMnIBJCBqgVQePPgJhHhRJCvXysWZnPnMQwqK8MKEt2C', '站长', '', 'admin');

-- 标签
INSERT INTO `tag` (`id`, `name`, `slug`, `description`) VALUES
(1, 'JavaScript',  'javascript',  '前端核心语言'),
(2, 'React',       'react',       'React 生态'),
(3, 'TypeScript',  'typescript',  '类型安全的 JavaScript'),
(4, 'CSS',         'css',         '样式与布局'),
(5, 'Spring Boot', 'spring-boot', 'Java 后端框架'),
(6, 'MySQL',       'mysql',       '关系型数据库'),
(7, 'Docker',      'docker',      '容器化部署'),
(8, '随笔',        'essay',       '生活与技术感悟');

-- 文章
INSERT INTO `post` (`id`, `title`, `slug`, `summary`, `cover_image`, `content`, `status`, `view_count`, `author_id`, `created_at`) VALUES

(1,
 '从零搭建 React + TypeScript 博客',
 'react-typescript-blog',
 '记录从零开始使用 React 18、TypeScript、Vite 和 Tailwind CSS 搭建个人博客的完整过程。',
 '',
 '## 前言\n\n一直想搭建一个自己的技术博客，折腾了几次 WordPress 之后决定用纯前端框架来写。最终选择了 **React 18 + TypeScript + Vite + Tailwind CSS** 的组合。\n\n## 技术选型\n\n| 技术 | 用途 |\n|------|------|\n| React 18 | UI 框架 |\n| TypeScript | 类型安全 |\n| Vite | 构建工具 |\n| Tailwind CSS | 样式方案 |\n| React Router | 路由管理 |\n\n## 项目初始化\n\n```bash\nnpm create vite@latest my-blog -- --template react-ts\ncd my-blog\nnpm install -D tailwindcss postcss autoprefixer\nnpx tailwindcss init -p\n```\n\n## 目录结构\n\n```\nsrc/\n├── components/   # 公共组件\n├── pages/         # 页面组件\n├── hooks/         # 自定义 Hooks\n├── data/          # 数据层\n└── types/         # 类型定义\n```\n\n## 总结\n\n整个搭建过程非常流畅，Vite 的热更新速度让人印象深刻。Tailwind CSS 的 utility-first 理念一旦适应了，写样式的效率会大幅提升。',
 'published', 128, 1, '2026-03-15 10:00:00'),

(2,
 'CSS 玻璃拟态设计指南',
 'glassmorphism-design-guide',
 '深入解析 Glassmorphism 设计风格的实现原理、CSS 技巧和最佳实践。',
 '',
 '## 什么是玻璃拟态\n\nGlassmorphism（玻璃拟态）是一种 UI 设计趋势，核心特征是：\n\n- **半透明背景**（`backdrop-filter: blur()`）\n- **微妙的边框**（`border: 1px solid rgba(255,255,255,0.18)`）\n- **背景模糊效果**\n\n## CSS 实现\n\n```css\n.glass-card {\n  background: rgba(255, 255, 255, 0.05);\n  backdrop-filter: blur(20px);\n  -webkit-backdrop-filter: blur(20px);\n  border: 1px solid rgba(255, 255, 255, 0.1);\n  border-radius: 16px;\n}\n```\n\n## 暗色模式适配\n\n暗色模式下玻璃效果更加突出，适当降低透明度即可。\n\n## 性能注意事项\n\n`backdrop-filter` 在低端设备上可能影响性能，建议只在关键元素上使用。',
 'published', 96, 1, '2026-03-20 14:30:00'),

(3,
 'Spring Boot 2.7 入门：RESTful API 实战',
 'spring-boot-restful-api',
 '使用 Spring Boot 2.7 构建 RESTful API 的完整指南，包含 MyBatis-Plus 集成。',
 '',
 '## 项目搭建\n\n使用 Spring Initializr 快速创建项目，选择以下依赖：\n\n- Spring Web\n- MyBatis Framework\n- MySQL Driver\n- Lombok\n\n## 分层架构\n\n```\ncom.blog/\n├── controller/   # 接口层\n├── service/       # 业务逻辑层\n├── mapper/        # 数据访问层\n├── entity/        # 实体类\n├── dto/           # 数据传输对象\n└── common/        # 公共类\n```\n\n## 统一响应格式\n\n```java\npublic class R<T> {\n    private int code;\n    private String message;\n    private T data;\n}\n```\n\n## 全局异常处理\n\n使用 `@RestControllerAdvice` 统一处理异常，返回标准格式。\n\n## 总结\n\nSpring Boot 2.7 + MyBatis-Plus 的组合非常高效，适合快速构建后端 API 服务。',
 'published', 74, 1, '2026-04-01 09:00:00'),

(4,
 'Docker Compose 部署全栈应用',
 'docker-compose-fullstack',
 '使用 Docker Compose 一键部署前端 + 后端 + 数据库的完整方案。',
 '',
 '## Dockerfile\n\n### 前端（Nginx）\n\n```dockerfile\nFROM node:18-alpine AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:alpine\nCOPY --from=build /app/dist /usr/share/nginx/html\n```\n\n### 后端（Spring Boot）\n\n```dockerfile\nFROM openjdk:8-jdk-alpine\nCOPY target/app.jar app.jar\nEXPOSE 8080\nENTRYPOINT ["java", "-jar", "app.jar"]\n```\n\n## docker-compose.yml\n\n```yaml\nversion: "3.8"\nservices:\n  frontend:\n    build: ./app\n    ports: ["80:80"]\n  backend:\n    build: ./server\n    ports: ["8080:8080"]\n  mysql:\n    image: mysql:8.0\n    environment:\n      MYSQL_ROOT_PASSWORD: root\n      MYSQL_DATABASE: blog_db\n```\n\n## 启动\n\n```bash\ndocker-compose up -d\n```',
 'published', 52, 1, '2026-04-05 16:00:00'),

(5,
 '写代码这件小事',
 'coding-little-things',
 '记录一些日常开发中的感悟和思考。',
 '',
 '## 关于坚持\n\n写代码这件事，最重要的不是天赋，而是坚持。\n\n每天进步一点点，回头看看已经走了很远。\n\n## 关于学习\n\n技术更新太快，与其追逐每一个新框架，不如打好基础。\n\n数据结构、算法、网络协议、操作系统——这些永远不会过时。\n\n## 关于分享\n\n写博客是最好的学习方式之一。把学到的东西用自己的话写出来，才是真正理解了。\n\n> "教是最好的学。"',
 'published', 38, 1, '2026-04-07 20:00:00'),

(6,
 'MyBatis-Plus 代码生成器配置',
 'mybatis-plus-generator',
 '配置 MyBatis-Plus 代码生成器，自动生成 Entity、Mapper、Service 层代码。',
 '',
 '## 依赖\n\n```xml\n<dependency>\n    <groupId>com.baomidou</groupId>\n    <artifactId>mybatis-plus-generator</artifactId>\n    <version>3.5.3.1</version>\n</dependency>\n```\n\n## 代码生成\n\n```java\nAutoGenerator generator = new AutoGenerator(dataSourceConfig);\ngenerator.setGlobalConfig(globalConfig);\ngenerator.setPackageInfo(packageConfig);\ngenerator.setStrategy(strategyConfig);\ngenerator.execute();\n```\n\n## 自定义模板\n\n可以修改 Freemarker 模板来定制生成的代码风格。',
 'draft', 0, 1, '2026-04-08 11:00:00');

-- 文章-标签关联
INSERT INTO `post_tag` (`post_id`, `tag_id`) VALUES
(1, 1), (1, 2), (1, 3),
(2, 4),
(3, 5), (3, 6),
(4, 7), (4, 5), (4, 6),
(5, 8),
(6, 5), (6, 6);
