package com.blog.common;

import lombok.Getter;

/**
 * 自定义业务异常
 * <p>
 * 在 Service 层抛出，由 GlobalExceptionHandler 统一捕获并返回给前端。
 * 支持三种构造方式：仅消息、枚举状态码、自定义状态码+消息。
 * </p>
 */
@Getter
public class BusinessException extends RuntimeException {

    /** 业务错误码 */
    private final int code;

    /**
     * 仅指定消息，状态码使用默认 500
     *
     * @param message 错误消息
     */
    public BusinessException(String message) {
        super(message);
        this.code = ResultCode.FAIL.getCode();
    }

    /**
     * 使用枚举状态码
     *
     * @param resultCode 状态码枚举
     */
    public BusinessException(ResultCode resultCode) {
        super(resultCode.getMessage());
        this.code = resultCode.getCode();
    }

    /**
     * 自定义状态码 + 消息
     *
     * @param code    错误码
     * @param message 错误消息
     */
    public BusinessException(int code, String message) {
        super(message);
        this.code = code;
    }
}
