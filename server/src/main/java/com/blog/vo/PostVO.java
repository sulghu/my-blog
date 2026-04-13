package com.blog.vo;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 文章响应 VO
 * <p>前端展示用，包含文章基本信息、作者名和关联标签列表。
 * 不包含 authorId 对应的完整作者信息，仅返回 authorName。</p>
 */
@Data
public class PostVO {

    /** 文章 ID */
    private Long id;

    /** 文章标题 */
    private String title;

    /** URL 友好名 */
    private String slug;

    /** 文章摘要 */
    private String summary;

    /** 封面图片 URL */
    private String coverImage;

    /** 文章内容（Markdown 格式） */
    private String content;

    /** 文章状态 */
    private String status;

    /** 浏览量 */
    private Long viewCount;

    /** 作者 ID */
    private Long authorId;

    /** 作者昵称（通过关联查询获取） */
    private String authorName;

    /** 创建时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    /** 更新时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;

    /** 关联的标签列表 */
    private List<TagVO> tags;
}
