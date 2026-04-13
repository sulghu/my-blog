package com.blog.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.ContentCachingRequestWrapper;

import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * 请求日志过滤器
 * - 记录请求方法、URI、参数
 * - 对请求体中的敏感字段（password、token、secret 等）进行脱敏
 * - 文件上传请求不打印请求体
 */
@Slf4j
@Component
public class RequestLoggingFilter extends OncePerRequestFilter {

    private static final Set<String> SENSITIVE_FIELDS = new HashSet<>(Arrays.asList(
            "password", "oldPassword", "newPassword",
            "token", "accessToken", "refreshToken",
            "secret", "apiKey", "apiSecret",
            "creditCard", "cardNumber"
    ));

    private static final Set<String> SKIP_CONTENT_TYPES = new HashSet<>(Arrays.asList(
            "multipart/form-data",
            "application/octet-stream"
    ));

    private static final Set<String> SKIP_URIS = new HashSet<>(Arrays.asList(
            "/swagger-ui",
            "/v3/api-docs",
            "/webjars"
    ));

    private final ObjectMapper objectMapper;

    public RequestLoggingFilter(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String uri = request.getRequestURI();

        // 跳过静态资源和 Swagger 文档
        if (SKIP_URIS.stream().anyMatch(uri::startsWith)) {
            filterChain.doFilter(request, response);
            return;
        }

        // 包装请求以支持多次读取 body
        ContentCachingRequestWrapper wrappedRequest = new ContentCachingRequestWrapper(request);

        long startTime = System.currentTimeMillis();
        try {
            filterChain.doFilter(wrappedRequest, response);
        } finally {
            long duration = System.currentTimeMillis() - startTime;
            logRequest(wrappedRequest, response.getStatus(), duration);
        }
    }

    private void logRequest(ContentCachingRequestWrapper request, int status, long duration) {
        try {
            String method = request.getMethod();
            String uri = request.getRequestURI();
            String queryString = request.getQueryString();
            String clientIp = getClientIp(request);

            // 构建日志
            StringBuilder sb = new StringBuilder();
            sb.append(String.format("[%s] %s %s", clientIp, method, uri));
            if (queryString != null) {
                sb.append("?").append(sanitizeQueryString(queryString));
            }

            // 请求体脱敏
            String contentType = request.getContentType();
            if (contentType != null && !SKIP_CONTENT_TYPES.stream().anyMatch(contentType::contains)) {
                byte[] buf = request.getContentAsByteArray();
                if (buf.length > 0) {
                    String body = new String(buf, StandardCharsets.UTF_8);
                    sb.append(" | body: ").append(sanitizeBody(body));
                }
            }

            sb.append(String.format(" → %d (%dms)", status, duration));

            // 根据状态码选择日志级别
            if (status >= 500) {
                log.error(sb.toString());
            } else if (status >= 400) {
                log.warn(sb.toString());
            } else {
                log.info(sb.toString());
            }
        } catch (Exception e) {
            // 日志记录本身失败不应影响请求
            log.debug("请求日志记录失败: {}", e.getMessage());
        }
    }

    /**
     * 对 JSON 请求体中的敏感字段进行脱敏
     */
    private String sanitizeBody(String body) {
        try {
            JsonNode node = objectMapper.readTree(body);
            if (node.isObject()) {
                ObjectNode objNode = (ObjectNode) node;
                for (String field : SENSITIVE_FIELDS) {
                    if (objNode.has(field)) {
                        String value = objNode.get(field).asText();
                        if (value != null && !value.isEmpty()) {
                            objNode.put(field, mask(value));
                        }
                    }
                }
                return objectMapper.writeValueAsString(objNode);
            }
            return body;
        } catch (Exception e) {
            // 非 JSON 格式，直接截断防止过长
            if (body.length() > 200) {
                return body.substring(0, 200) + "...(truncated)";
            }
            return body;
        }
    }

    /**
     * 对查询参数中的敏感字段进行脱敏
     */
    private String sanitizeQueryString(String queryString) {
        String[] pairs = queryString.split("&");
        return Arrays.stream(pairs)
                .map(pair -> {
                    String[] kv = pair.split("=", 2);
                    if (kv.length == 2 && SENSITIVE_FIELDS.contains(kv[0])) {
                        return kv[0] + "=" + mask(kv[1]);
                    }
                    return pair;
                })
                .collect(Collectors.joining("&"));
    }

    /**
     * 脱敏：保留前 2 位，其余用 * 替代
     */
    private String mask(String value) {
        if (value.length() <= 2) {
            return "**";
        }
        return value.substring(0, 2) + "******";
    }

    /**
     * 获取客户端真实 IP
     */
    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("X-Real-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        // 多级代理时取第一个
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }
}
