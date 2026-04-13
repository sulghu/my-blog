package com.blog.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

import java.util.Arrays;
import java.util.List;

/**
 * CORS 跨域配置
 * 开发环境允许所有源，生产环境通过配置注入允许的域名列表
 *
 * 生产环境使用方式：在 application-prod.yml 中配置
 * cors:
 *   allowed-origins: https://yourdomain.com,https://admin.yourdomain.com
 */
@Configuration
public class CorsConfig {

    @Value("${cors.allowed-origins:}")
    private String allowedOrigins;

    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();

        // 如果配置了具体域名列表则使用白名单，否则允许所有（仅开发环境）
        if (allowedOrigins != null && !allowedOrigins.trim().isEmpty()) {
            List<String> origins = Arrays.asList(allowedOrigins.trim().split(","));
            for (String origin : origins) {
                config.addAllowedOrigin(origin.trim());
            }
        } else {
            config.addAllowedOriginPattern("*");
        }

        // 允许所有请求头
        config.addAllowedHeader("*");

        // 允许所有 HTTP 方法
        config.addAllowedMethod("*");

        // 允许携带凭证（Cookie / Authorization header）
        config.setAllowCredentials(true);

        // 暴露的响应头（前端需要读取的自定义头）
        config.addExposedHeader("Authorization");
        config.addExposedHeader("Content-Disposition");

        // 预检请求缓存时间（秒）
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);

        return new CorsFilter(source);
    }
}
