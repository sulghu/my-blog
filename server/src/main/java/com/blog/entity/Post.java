package com.blog.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 文章实体
 * <p>对应数据库 post 表，存储博客文章内容</p>
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("post")
public class Post extends BaseEntity {

    /** 文章 ID（自增主键） */
    @TableId(type = IdType.AUTO)
    private Long id;

    /** 文章标题 */
    private String title;

    /** URL 友好名（用于生成文章详情页路径，如 /posts/my-first-post） */
    private String slug;

    /** 文章摘要（列表页展示用） */
    private String summary;

    /** 封面图片 URL */
    private String coverImage;

    /** 文章内容（Markdown 格式，LONGTEXT 类型） */
    private String content;

    /** 状态：draft-草稿 published-已发布 */
    private String status;

    /** 浏览量（每次详情页访问 +1） */
    private Long viewCount;

    /** 作者 ID（关联 user 表） */
    private Long authorId;
}
