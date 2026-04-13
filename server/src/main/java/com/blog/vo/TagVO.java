package com.blog.vo;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 标签响应 VO
 * <p>前端展示用，比 Entity 多出 postCount 字段（关联文章数）</p>
 */
@Data
public class TagVO {

    /** 标签 ID */
    private Long id;

    /** 标签名称 */
    private String name;

    /** URL 友好名 */
    private String slug;

    /** 标签描述 */
    private String description;

    /** 该标签下的文章数（通过 post_tag 表统计） */
    private Long postCount;

    /** 创建时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
}
