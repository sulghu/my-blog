package com.blog.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Spring Security 核心配置
 * <p>
 * 采用 JWT 无状态认证方案：
 * <ul>
 *   <li>关闭 CSRF（前后端分离架构不需要）</li>
 *   <li>关闭 Session（使用 JWT Token 而非服务端会话）</li>
 *   <li>公开接口 permitAll()：文章查询、标签查询、站点设置、作者资料、登录、上传文件访问</li>
 *   <li>管理接口 /api/admin/** 需要认证</li>
 *   <li>anyRequest().denyAll() 兜底拒绝所有未配置的路径</li>
 * </ul>
 * </p>
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    /** JWT 认证过滤器，在请求到达 Controller 之前提取并验证 Token */
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    /** 未认证时的异常处理器，返回 JSON 格式的 401 响应 */
    private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;

    /**
     * 密码编码器（BCrypt）
     * <p>用于登录密码校验和注册/修改密码时的加密</p>
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * 构建 Spring Security 过滤器链
     * <p>配置 CORS、CSRF、Session、权限规则和 JWT 过滤器</p>
     */
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // 启用 CORS（必须在 CSRF 之前）
            .cors().and()

            // 关闭 CSRF（前后端分离不需要）
            .csrf().disable()

            // 关闭 Session（使用 JWT 无状态认证）
            .sessionManagement()
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            .and()

            // 异常处理
            .exceptionHandling()
                .authenticationEntryPoint(jwtAuthenticationEntryPoint)
            .and()

            // 接口权限配置
            .authorizeRequests()
                // 公开接口
                .antMatchers(
                        "/api/posts/**",
                        "/api/tags/**",
                        "/api/site-settings",
                        "/api/author-profile",
                        "/api/auth/login",
                        "/uploads/**"
                ).permitAll()
                // 管理接口需要认证
                .antMatchers("/api/admin/**").authenticated()
                // Swagger 仅 dev 环境允许
                .antMatchers(
                        "/swagger-ui/**",
                        "/swagger-ui.html",
                        "/v3/api-docs/**",
                        "/doc.html",
                        "/webjars/**"
                ).permitAll()
                // 其他请求默认拒绝
                .anyRequest().denyAll()
            .and()

            // 禁用默认登出
            .logout().disable()
            // 禁用 formLogin
            .formLogin().disable()
            // 禁用 httpBasic
            .httpBasic().disable();

        // 添加 JWT 过滤器
        http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
