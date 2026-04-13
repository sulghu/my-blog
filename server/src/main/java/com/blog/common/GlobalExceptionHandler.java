package com.blog.common;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.validation.BindException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import javax.servlet.http.HttpServletRequest;
import java.util.stream.Collectors;

/**
 * 全局异常处理器
 * <p>
 * 使用 @RestControllerAdvice 统一拦截 Controller 层抛出的异常，返回统一格式的 JSON 响应。
 * 异常处理优先级：
 * <ol>
 *   <li>BusinessException → 业务异常，WARN 级别日志，返回自定义状态码</li>
 *   <li>MethodArgumentNotValidException → @Valid @RequestBody 参数校验失败</li>
 *   <li>BindException → @Valid 表单参数绑定失败</li>
 *   <li>Exception → 兜底处理，ERROR 级别日志，返回 500</li>
 * </ol>
 * </p>
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * 业务异常处理
     * <p>Service 层抛出的 BusinessException 在此统一捕获</p>
     *
     * @param e       业务异常
     * @param request 当前请求
     * @return 统一响应（包含业务状态码和消息）
     */
    @ExceptionHandler(BusinessException.class)
    public R<Void> handleBusinessException(BusinessException e, HttpServletRequest request) {
        log.warn("业务异常: {} - URI: {}", e.getMessage(), request.getRequestURI());
        return R.fail(e.getCode(), e.getMessage());
    }

    /**
     * 参数校验异常处理 - @Valid @RequestBody
     * <p>JSON 请求体参数校验失败时触发，拼接所有字段错误消息</p>
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public R<Void> handleValidException(MethodArgumentNotValidException e) {
        String message = e.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .collect(Collectors.joining("; "));
        log.warn("参数校验失败: {}", message);
        return R.fail(ResultCode.VALIDATE_ERROR.getCode(), message);
    }

    /**
     * 参数校验异常处理 - @Valid 表单绑定
     * <p>表单提交参数绑定失败时触发</p>
     */
    @ExceptionHandler(BindException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public R<Void> handleBindException(BindException e) {
        String message = e.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .collect(Collectors.joining("; "));
        log.warn("参数绑定失败: {}", message);
        return R.fail(ResultCode.VALIDATE_ERROR.getCode(), message);
    }

    /**
     * 兜底异常处理 - 所有未被上述方法捕获的异常
     * <p>记录完整堆栈到 ERROR 日志，返回通用的 500 错误消息（不泄露内部细节）</p>
     */
    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public R<Void> handleException(Exception e, HttpServletRequest request) {
        log.error("系统异常: {} - URI: {}", e.getMessage(), request.getRequestURI(), e);
        return R.fail("服务器内部错误，请稍后重试");
    }
}
