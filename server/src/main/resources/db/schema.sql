-- =============================================
-- Blog Database Schema
-- MySQL 5.7+ / 8.0+
-- =============================================

CREATE DATABASE IF NOT EXISTS blog_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;

USE blog_db;

-- -------------------------------------------
-- 1. 用户表
-- -------------------------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user` (
  `id`          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username`    VARCHAR(50)  NOT NULL                COMMENT '用户名',
  `password`    VARCHAR(255) NOT NULL                COMMENT '密码（BCrypt 加密）',
  `nickname`    VARCHAR(50)  DEFAULT ''               COMMENT '昵称',
  `avatar`      VARCHAR(500) DEFAULT ''               COMMENT '头像 URL',
  `role`        VARCHAR(20)  NOT NULL DEFAULT 'admin' COMMENT '角色：admin',
  `status`      TINYINT      NOT NULL DEFAULT 1       COMMENT '状态：1-启用 0-禁用',
  `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- -------------------------------------------
-- 2. 标签表
-- -------------------------------------------
DROP TABLE IF EXISTS `tag`;
CREATE TABLE `tag` (
  `id`          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name`        VARCHAR(50)  NOT NULL                COMMENT '标签名称',
  `slug`        VARCHAR(50)  NOT NULL                COMMENT 'URL 友好名',
  `description` VARCHAR(200) DEFAULT ''               COMMENT '标签描述',
  `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='标签表';

-- -------------------------------------------
-- 3. 文章表
-- -------------------------------------------
DROP TABLE IF EXISTS `post`;
CREATE TABLE `post` (
  `id`            BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键',
  `title`         VARCHAR(200)  NOT NULL                COMMENT '标题',
  `slug`          VARCHAR(200)  NOT NULL                COMMENT 'URL 友好名',
  `summary`       VARCHAR(500)  DEFAULT ''               COMMENT '摘要',
  `cover_image`   VARCHAR(500)  DEFAULT ''               COMMENT '封面图 URL',
  `content`       LONGTEXT      NOT NULL                COMMENT 'Markdown 内容',
  `status`        VARCHAR(20)   NOT NULL DEFAULT 'draft' COMMENT '状态：draft-草稿 published-已发布',
  `view_count`    BIGINT        NOT NULL DEFAULT 0       COMMENT '浏览量',
  `author_id`     BIGINT        NOT NULL                COMMENT '作者 ID',
  `created_at`    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at`    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_slug` (`slug`),
  KEY `idx_status` (`status`),
  KEY `idx_author` (`author_id`),
  KEY `idx_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文章表';

-- -------------------------------------------
-- 4. 文章-标签关联表
-- -------------------------------------------
DROP TABLE IF EXISTS `post_tag`;
CREATE TABLE `post_tag` (
  `id`       BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `post_id`  BIGINT NOT NULL COMMENT '文章 ID',
  `tag_id`   BIGINT NOT NULL COMMENT '标签 ID',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_post_tag` (`post_id`, `tag_id`),
  KEY `idx_tag` (`tag_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文章-标签关联表';
