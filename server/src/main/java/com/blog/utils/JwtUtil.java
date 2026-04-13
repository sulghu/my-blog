package com.blog.utils;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

/**
 * JWT 工具类
 * <p>
 * 负责 JWT Token 的全生命周期管理：生成、解析、校验。
 * 使用 HS256 算法签名，密钥从 application.yml 的 jwt.secret 读取。
 * 默认有效期为 24 小时（86400 秒）。
 * </p>
 */
@Component
public class JwtUtil {

    /**
     * JWT 签名密钥（从环境变量 JWT_SECRET 注入，不设默认值，未配置则启动失败）
     * <p>通过 application.yml 的 jwt.secret: ${JWT_SECRET} 间接读取环境变量</p>
     */
    @Value("${jwt.secret}")
    private String secret;

    /** Token 有效期（秒），默认 24 小时 */
    @Value("${jwt.expiration:86400}")
    private long expiration;

    /** HMAC-SHA256 密钥对象 */
    private SecretKey key;

    /**
     * 初始化密钥对象
     * <p>将配置的字符串密钥转换为 SecretKey，并校验密钥长度满足 HS256 的 256 位（32 字节）要求</p>
     *
     * @throws IllegalStateException 如果密钥为空或少于 32 字节
     */
    @PostConstruct
    public void init() {
        if (secret == null || secret.trim().isEmpty()) {
            throw new IllegalStateException(
                    "JWT 密钥未配置！请设置环境变量 JWT_SECRET（至少 32 个字符）。"
                    + "示例: export JWT_SECRET=your-secret-key-at-least-256-bits");
        }
        if (secret.length() < 32) {
            throw new IllegalStateException(
                    "JWT 密钥长度不足！当前 " + secret.length() + " 字符，至少需要 32 个字符（256 位）");
        }
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        this.key = Keys.hmacShaKeyFor(keyBytes);
    }

    /**
     * 生成 JWT Token
     * <p>将 userId、username、role 写入 Claims</p>
     *
     * @param userId   用户 ID
     * @param username 用户名
     * @param role     用户角色
     * @return JWT Token 字符串
     */
    public String generateToken(Long userId, String username, String role) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", userId);
        claims.put("username", username);
        claims.put("role", role);

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(username)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expiration * 1000))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * 解析 Token，返回 Claims（载荷）
     *
     * @param token JWT Token
     * @return Claims 对象，包含 userId、username、role 等信息
     * @throws io.jsonwebtoken.JwtException 如果 Token 无效或已过期
     */
    public Claims parseToken(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    /**
     * 从 token 中获取用户名
     */
    public String getUsername(String token) {
        return parseToken(token).getSubject();
    }

    /**
     * 从 token 中获取用户 ID
     */
    public Long getUserId(String token) {
        return parseToken(token).get("userId", Long.class);
    }

    /**
     * 验证 Token 是否有效（未过期且签名正确）
     *
     * @param token JWT Token
     * @return true=有效，false=无效
     */
    public boolean validateToken(String token) {
        try {
            parseToken(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * 判断 Token 是否已过期
     *
     * @param token JWT Token
     * @return true=已过期，false=未过期
     */
    public boolean isTokenExpired(String token) {
        try {
            return parseToken(token).getExpiration().before(new Date());
        } catch (Exception e) {
            return true;
        }
    }

    /** 获取 Token 有效期（秒） */
    public long getExpiration() {
        return expiration;
    }
}
