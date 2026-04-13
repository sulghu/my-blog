package com.blog.vo;

import lombok.Data;

/**
 * 登录响应 VO
 * <p>返回给前端的登录结果，包含 JWT Token 和用户基本信息</p>
 */
@Data
public class LoginVO {

    /** JWT Token */
    private String token;

    /** Token 过期时间（秒），默认 24 小时 = 86400 秒 */
    private Long expiresIn;

    /** 当前登录用户信息 */
    private UserVO user;
}
