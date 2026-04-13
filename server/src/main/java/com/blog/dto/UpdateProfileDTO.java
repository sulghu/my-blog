package com.blog.dto;

import lombok.Data;

import javax.validation.constraints.Size;

/**
 * 更新个人信息请求 DTO
 * <p>所有字段均可选，仅更新非 null 字段（增量更新）</p>
 */
@Data
public class UpdateProfileDTO {

    /** 新用户名（选填，3-20 个字符，仅字母数字下划线） */
    @Size(max = 20, message = "用户名不能超过20个字符")
    private String username;

    /** 新昵称（选填） */
    @Size(max = 50, message = "昵称不能超过50个字符")
    private String nickname;

    /** 新头像 URL（选填） */
    @Size(max = 500, message = "头像地址不能超过500个字符")
    private String avatar;
}
