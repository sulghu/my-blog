package com.blog.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;

/**
 * 修改密码请求 DTO
 * <p>需要同时提供旧密码和新密码，旧密码用于验证身份</p>
 */
@Data
public class ChangePasswordDTO {

    /** 旧密码（必填） */
    @NotBlank(message = "旧密码不能为空")
    private String oldPassword;

    /** 新密码（必填，6-32 位） */
    @NotBlank(message = "新密码不能为空")
    @Size(min = 6, max = 32, message = "密码长度为6-32位")
    private String newPassword;
}
