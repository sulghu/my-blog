package com.blog.config;

import com.blog.service.SiteSettingService;
import com.blog.utils.LoginRateLimiter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

import java.util.Map;

/**
 * 限流配置
 * <p>
 * 将 {@link LoginRateLimiter} 注册为 Spring Bean，
 * 并通过定时任务实现：
 * <ul>
 *   <li>每分钟清理过期的限流记录</li>
 *   <li>每 30 秒从 site_setting 表同步限流参数（支持管理后台实时调整）</li>
 * </ul>
 * </p>
 */
@Slf4j
@Configuration
@EnableScheduling
@RequiredArgsConstructor
public class RateLimitConfig {

    private final SiteSettingService siteSettingService;

    /** site_setting 中存储限流参数的 key */
    private static final String KEY_MAX_ATTEMPTS = "loginMaxAttempts";
    private static final String KEY_LOCK_MINUTES = "loginLockMinutes";

    /** 上次同步的参数值，避免不必要的更新 */
    private int lastMaxAttempts = -1;
    private int lastLockMinutes = -1;

    /** 限流器 Bean 引用 */
    private LoginRateLimiter loginRateLimiter;

    /**
     * 注册登录限流器为 Spring Bean
     */
    @Bean
    public LoginRateLimiter loginRateLimiter() {
        loginRateLimiter = new LoginRateLimiter();
        return loginRateLimiter;
    }

    /**
     * 每分钟清理过期的限流记录
     */
    @Scheduled(fixedRate = 60000)
    public void cleanupExpiredRecords() {
        if (loginRateLimiter != null) {
            loginRateLimiter.cleanup();
        }
    }

    /**
     * 每 30 秒从 site_setting 同步限流参数
     * <p>管理后台修改 loginMaxAttempts / loginLockMinutes 后，自动生效，无需重启</p>
     */
    @Scheduled(fixedRate = 30000, initialDelay = 5000)
    public void syncRateLimitConfig() {
        try {
            Map<String, String> settings = siteSettingService.getAll();
            String maxAttemptsStr = settings.get(KEY_MAX_ATTEMPTS);
            String lockMinutesStr = settings.get(KEY_LOCK_MINUTES);

            int maxAttempts = -1;
            int lockMinutes = -1;

            if (maxAttemptsStr != null && !maxAttemptsStr.isEmpty()) {
                try {
                    maxAttempts = Integer.parseInt(maxAttemptsStr);
                    if (maxAttempts < 1) maxAttempts = -1;
                } catch (NumberFormatException ignored) {
                }
            }

            if (lockMinutesStr != null && !lockMinutesStr.isEmpty()) {
                try {
                    lockMinutes = Integer.parseInt(lockMinutesStr);
                    if (lockMinutes < 1) lockMinutes = -1;
                } catch (NumberFormatException ignored) {
                }
            }

            // 没有变化则跳过
            if (maxAttempts == lastMaxAttempts && lockMinutes == lastLockMinutes) {
                return;
            }

            // 使用默认值
            if (maxAttempts <= 0) maxAttempts = 5;
            if (lockMinutes <= 0) lockMinutes = 15;

            if (loginRateLimiter != null) {
                loginRateLimiter.updateConfig(maxAttempts, lockMinutes);
            }
            lastMaxAttempts = maxAttempts;
            lastLockMinutes = lockMinutes;
        } catch (Exception e) {
            log.warn("同步限流配置失败: {}", e.getMessage());
        }
    }
}
