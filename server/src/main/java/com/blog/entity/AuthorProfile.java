package com.blog.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 作者个人资料实体
 * <p>
 * 对应数据库 author_profile 表，采用单行存储（全局唯一一条记录）。
 * 从 site_setting 表拆分而来，职责明确：仅存储作者展示信息（头像、名称、简介等）。
 * 与 site_setting（站点配置）完全解耦，各自独立管理。
 * </p>
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("author_profile")
public class AuthorProfile extends BaseEntity {

    /** 自增主键 */
    @TableId(type = IdType.AUTO)
    private Long id;

    /** 头像 URL */
    private String avatarUrl;

    /** 作者名称（关于页面展示） */
    private String authorName;

    /** 作者头衔（如"全栈开发者 / 写作者"） */
    private String authorTitle;

    /** 个人简介 */
    private String bio;

    /** 技术栈（英文逗号分隔） */
    private String techStack;

    /** 邮箱 */
    private String email;

    /** 所在地 */
    private String location;

    /** GitHub 地址 */
    private String githubUrl;
}
