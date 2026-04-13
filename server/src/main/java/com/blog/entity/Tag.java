package com.blog.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 标签实体
 * <p>对应数据库 tag 表，用于文章分类</p>
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tag")
public class Tag extends BaseEntity {

    /** 标签 ID（自增主键） */
    @TableId(type = IdType.AUTO)
    private Long id;

    /** 标签名称（唯一，如 "Java"、"前端"） */
    private String name;

    /** URL 友好名（唯一，用于生成标签页路径，如 /tag/java） */
    private String slug;

    /** 标签描述 */
    private String description;
}
