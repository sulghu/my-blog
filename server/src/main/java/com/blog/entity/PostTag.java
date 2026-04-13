package com.blog.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

/**
 * 文章-标签关联实体
 * <p>
 * 对应数据库 post_tag 中间表，实现文章与标签的多对多关系。
 * 无继承 BaseEntity（中间表不需要 createdAt/updatedAt）。
 * </p>
 */
@Data
@TableName("post_tag")
public class PostTag {

    /** 关联 ID（自增主键） */
    @TableId(type = IdType.AUTO)
    private Long id;

    /** 文章 ID（关联 post 表） */
    private Long postId;

    /** 标签 ID（关联 tag 表） */
    private Long tagId;
}
