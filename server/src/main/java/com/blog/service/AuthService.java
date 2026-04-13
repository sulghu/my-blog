package com.blog.service;

import com.blog.dto.LoginDTO;
import com.blog.vo.LoginVO;

/**
 * 认证服务接口
 */
public interface AuthService {

    /**
     * 用户登录（含限流检查）
     *
     * @param dto     登录请求参数
     * @param clientIp 客户端 IP 地址，用于限流
     * @return 登录响应（Token + 用户信息）
     */
    LoginVO login(LoginDTO dto, String clientIp);
}
