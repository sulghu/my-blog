package com.blog.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;

/**
 * 创建/更新标签请求 DTO
 * <p>name 和 slug 均为必填项，且有全局唯一性约束</p>
 */
@Data
public class TagDTO {

    /** 标签名称（必填，全局唯一） */
    @NotBlank(message = "标签名称不能为空")
    @Size(max = 50, message = "标签名称不能超过50字")
    private String name;

    /** URL 友好名（必填，全局唯一，如 "java"、"frontend"） */
    @NotBlank(message = "slug不能为空")
    @Size(max = 50, message = "slug不能超过50字")
    private String slug;

    /** 标签描述（选填） */
    @Size(max = 200, message = "描述不能超过200字")
    private String description;
}
