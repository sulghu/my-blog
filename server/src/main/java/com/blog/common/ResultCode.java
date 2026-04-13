package com.blog.common;

import lombok.Getter;

/**
 * 响应状态码枚举
 */
@Getter
public enum ResultCode {

    SUCCESS(200, "操作成功"),
    FAIL(500, "操作失败"),

    // ===== 参数校验 4xx =====
    BAD_REQUEST(400, "请求参数错误"),
    UNAUTHORIZED(401, "未认证"),
    FORBIDDEN(403, "无权限"),
    NOT_FOUND(404, "资源不存在"),
    TOO_MANY_REQUESTS(429, "请求过于频繁"),
    VALIDATE_ERROR(400, "参数校验失败"),

    // ===== 用户相关 1xxx =====
    USER_NOT_FOUND(1001, "用户不存在"),
    USERNAME_EXIST(1002, "用户名已存在"),
    PASSWORD_ERROR(1003, "密码错误"),
    ACCOUNT_DISABLED(1004, "账号已禁用"),

    // ===== 文章相关 2xxx =====
    POST_NOT_FOUND(2001, "文章不存在"),

    // ===== 标签相关 3xxx =====
    TAG_NOT_FOUND(3001, "标签不存在"),
    TAG_NAME_EXIST(3002, "标签名已存在"),
    TAG_SLUG_EXIST(3003, "标签 slug 已存在");

    /** 状态码 */
    private final int code;

    /** 状态描述 */
    private final String message;

    /**
     * 构造状态码枚举
     *
     * @param code    数字状态码
     * @param message 中文描述
     */
    ResultCode(int code, String message) {
        this.code = code;
        this.message = message;
    }
}
