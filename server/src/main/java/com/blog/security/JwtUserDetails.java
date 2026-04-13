package com.blog.security;

import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * JWT 用户信息载体
 * <p>
 * 从 JWT Token 中解析的用户身份信息，存入 SecurityContext。
 * Controller 层可通过 {@code SecurityContextHolder.getContext().getAuthentication().getPrincipal()}
 * 获取当前登录用户的身份。
 * </p>
 */
@Data
@AllArgsConstructor
public class JwtUserDetails {

    /** 用户 ID（数据库主键） */
    private Long userId;

    /** 用户名 */
    private String username;

    /** 用户角色（如 admin） */
    private String role;
}
