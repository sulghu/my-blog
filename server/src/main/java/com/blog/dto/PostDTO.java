package com.blog.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Pattern;
import javax.validation.constraints.Size;
import java.util.List;

/**
 * 创建/更新文章请求 DTO
 * <p>接收前端文章编辑表单数据，title 和 content 为必填项</p>
 */
@Data
public class PostDTO {

    /** 文章标题（必填） */
    @NotBlank(message = "标题不能为空")
    @Size(max = 200, message = "标题不能超过200字")
    private String title;

    /** URL 友好名（选填，不填则根据标题自动生成） */
    @Size(max = 200, message = "slug不能超过200字")
    private String slug;

    /** 文章摘要（选填，列表页展示用） */
    @Size(max = 500, message = "摘要不能超过500字")
    private String summary;

    /** 封面图片 URL（选填） */
    private String coverImage;

    /** 文章内容（必填，Markdown 格式） */
    @NotBlank(message = "内容不能为空")
    @Size(max = 100000, message = "文章内容不能超过100000字")
    private String content;

    /** 文章状态：draft-草稿 published-已发布 */
    @Pattern(regexp = "draft|published", message = "状态只能是 draft 或 published")
    private String status;

    /** 关联标签 ID 列表（选填） */
    private List<Long> tagIds;
}
