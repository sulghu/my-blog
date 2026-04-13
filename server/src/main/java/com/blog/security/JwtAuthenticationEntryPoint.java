package com.blog.security;

import com.blog.common.R;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

/**
 * 未认证异常处理器
 * <p>
 * 当用户访问需要认证的接口但未提供有效 JWT Token 时触发。
 * 默认行为是重定向到登录页，此处覆盖为返回 JSON 格式的 401 响应，
 * 适配前后端分离架构，由前端统一处理未认证状态。
 * </p>
 */
@Component
@RequiredArgsConstructor
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

    private final ObjectMapper objectMapper;

    @Override
    public void commence(HttpServletRequest request,
                         HttpServletResponse response,
                         AuthenticationException authException) throws IOException {
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);

        R<Void> result = R.fail(401, "未认证，请先登录");
        response.getWriter().write(objectMapper.writeValueAsString(result));
    }
}
