package com.blog.utils;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Iterator;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 登录限流器
 * <p>
 * 基于内存的滑动窗口限流，防止暴力破解。
 * 通过 site_setting 表中的 {@code loginMaxAttempts}（最大尝试次数，默认 5）
 * 和 {@code loginLockMinutes}（锁定时长/分钟，默认 15）动态配置。
 * </p>
 * <p>
 * 管理后台可在「安全设置」中实时调整这两个参数，无需重启服务。
 * </p>
 */
public class LoginRateLimiter {

    private static final Logger log = LoggerFactory.getLogger(LoginRateLimiter.class);

    /** 默认最大尝试次数 */
    private static final int DEFAULT_MAX_ATTEMPTS = 5;
    /** 默认锁定时长（分钟） */
    private static final int DEFAULT_LOCK_MINUTES = 15;
    /** 默认限流时间窗口（毫秒），等于锁定时长 */
    private static final long DEFAULT_WINDOW_MS = DEFAULT_LOCK_MINUTES * 60 * 1000L;

    /** 记录每个 key（IP 或 IP+username）的失败时间戳列表 */
    private final Map<String, FailRecord> failRecords = new ConcurrentHashMap<>();

    /** 当前最大尝试次数（可动态更新） */
    private volatile int maxAttempts = DEFAULT_MAX_ATTEMPTS;
    /** 当前时间窗口毫秒数（可动态更新） */
    private volatile long windowMs = DEFAULT_LOCK_MINUTES * 60 * 1000L;

    /**
     * 失败记录
     */
    private static class FailRecord {
        /** 失败次数 */
        int count;
        /** 首次失败时间戳（毫秒） */
        long firstFailTime;

        FailRecord() {
            this.count = 0;
            this.firstFailTime = 0;
        }
    }

    /**
     * 检查是否被限流
     *
     * @param key 限流标识（通常为 IP 地址或 IP+用户名组合）
     * @return true=被限流（拒绝登录），false=允许尝试
     */
    public boolean isLimited(String key) {
        FailRecord record = failRecords.get(key);
        if (record == null) {
            return false;
        }

        long now = System.currentTimeMillis();
        // 窗口已过期，清除记录
        if (now - record.firstFailTime > windowMs) {
            failRecords.remove(key);
            return false;
        }

        return record.count >= maxAttempts;
    }

    /**
     * 记录一次登录失败
     *
     * @param key 限流标识
     */
    public void recordFailure(String key) {
        long now = System.currentTimeMillis();
        failRecords.compute(key, (k, record) -> {
            if (record == null || now - record.firstFailTime > windowMs) {
                // 新窗口
                FailRecord newRecord = new FailRecord();
                newRecord.count = 1;
                newRecord.firstFailTime = now;
                return newRecord;
            }
            // 窗口内累加
            record.count++;
            return record;
        });

        // 检查是否刚好达到上限，打印日志
        FailRecord current = failRecords.get(key);
        if (current != null && current.count == maxAttempts) {
            log.warn("登录限流触发: key={}, 已连续失败 {} 次, 锁定 {} 分钟",
                    key, maxAttempts, windowMs / 60000);
        }
    }

    /**
     * 记录登录成功，清除该 key 的失败记录
     *
     * @param key 限流标识
     */
    public void recordSuccess(String key) {
        failRecords.remove(key);
    }

    /**
     * 获取剩余重试次数
     *
     * @param key 限流标识
     * @return 剩余次数，-1 表示已被锁定
     */
    public int getRemainingAttempts(String key) {
        FailRecord record = failRecords.get(key);
        if (record == null) {
            return maxAttempts;
        }

        long now = System.currentTimeMillis();
        if (now - record.firstFailTime > windowMs) {
            failRecords.remove(key);
            return maxAttempts;
        }

        return Math.max(0, maxAttempts - record.count);
    }

    /**
     * 动态更新限流参数
     *
     * @param maxAttempts    最大尝试次数
     * @param lockMinutes    锁定时长（分钟）
     */
    public void updateConfig(int maxAttempts, int lockMinutes) {
        if (maxAttempts > 0) {
            this.maxAttempts = maxAttempts;
        }
        if (lockMinutes > 0) {
            this.windowMs = lockMinutes * 60 * 1000L;
        }
        log.info("登录限流配置已更新: 最大尝试次数={}, 锁定时长={}分钟", this.maxAttempts, this.windowMs / 60000);
    }

    /**
     * 定期清理过期记录（建议每分钟调用一次）
     */
    public void cleanup() {
        long now = System.currentTimeMillis();
        Iterator<Map.Entry<String, FailRecord>> it = failRecords.entrySet().iterator();
        int cleaned = 0;
        while (it.hasNext()) {
            Map.Entry<String, FailRecord> entry = it.next();
            if (now - entry.getValue().firstFailTime > windowMs) {
                it.remove();
                cleaned++;
            }
        }
        if (cleaned > 0) {
            log.debug("登录限流清理过期记录: {} 条", cleaned);
        }
    }

    public int getMaxAttempts() {
        return maxAttempts;
    }

    public int getLockMinutes() {
        return (int) (windowMs / 60000);
    }
}
