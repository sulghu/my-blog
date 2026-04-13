package com.blog.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.blog.common.BusinessException;
import com.blog.common.ResultCode;
import com.blog.entity.SiteSetting;
import com.blog.mapper.SiteSettingMapper;
import com.blog.service.SiteSettingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * 站点设置服务实现
 * <p>
 * 基于 KV（键值对）存储的站点配置服务，使用 site_setting 表。
 * 职责范围：仅管理站点级配置（名称、Logo、页脚文案）。
 * 个人信息已拆分至 {@link com.blog.service.AuthorProfileService}。
 * </p>
 * <p>
 * 安全措施：
 * <ul>
 *   <li>白名单校验：只允许更新预定义的 key（ALLOWED_KEYS），防止任意 KV 注入</li>
 *   <li>长度校验：每个 key 有最大字符数限制（MAX_LENGTHS）</li>
 *   <li>空值跳过：值为 null 或空白时不存储</li>
 *   <li>Upsert 逻辑：已存在则更新，不存在则新增</li>
 * </ul>
 * </p>
 */
@Service
@RequiredArgsConstructor
public class SiteSettingServiceImpl implements SiteSettingService {

    private final SiteSettingMapper siteSettingMapper;

    /** 允许的站点设置 key 白名单（仅站点级配置） */
    private static final Set<String> ALLOWED_KEYS = Collections.unmodifiableSet(
            new HashSet<>(Arrays.asList(
                    "siteName", "siteLogo", "footerText",
                    "heroTitle", "heroSubtitle",
                    "loginMaxAttempts", "loginLockMinutes"
            ))
    );

    /** 每个站点设置 key 的最大长度 */
    private static final Map<String, Integer> MAX_LENGTHS;
    static {
        Map<String, Integer> m = new HashMap<>();
        m.put("siteName", 100);
        m.put("siteLogo", 500);
        m.put("footerText", 200);
        m.put("heroTitle", 100);
        m.put("heroSubtitle", 500);
        m.put("loginMaxAttempts", 10);
        m.put("loginLockMinutes", 10);
        MAX_LENGTHS = Collections.unmodifiableMap(m);
    }

    /**
     * 获取所有站点设置，返回 Map&lt;key, value&gt;
     */
    @Override
    public Map<String, String> getAll() {
        List<SiteSetting> list = siteSettingMapper.selectList(null);
        Map<String, String> map = new HashMap<>(list.size());
        for (SiteSetting s : list) {
            map.put(s.getSettingKey(), s.getSettingValue());
        }
        return map;
    }

    /**
     * 批量更新站点设置（事务）
     * <p>遍历每个 key-value 对，依次执行：白名单校验 → 长度校验 → Upsert</p>
     */
    @Override
    @Transactional
    public void batchUpdate(Map<String, String> settings) {
        if (settings == null || settings.isEmpty()) {
            return;
        }

        for (Map.Entry<String, String> entry : settings.entrySet()) {
            String key = entry.getKey();
            String value = entry.getValue();

            // 1. 白名单校验
            if (!ALLOWED_KEYS.contains(key)) {
                throw new BusinessException(ResultCode.BAD_REQUEST.getCode(),
                        "不允许的设置项: " + key);
            }

            // 2. 长度校验
            if (value != null) {
                Integer maxLen = MAX_LENGTHS.get(key);
                if (maxLen != null && value.length() > maxLen) {
                    throw new BusinessException(ResultCode.BAD_REQUEST.getCode(),
                            "设置项 " + key + " 的值不能超过 " + maxLen + " 个字符");
                }
            }

            // 3. 值为空时跳过（不存储空值）
            if (value == null || value.trim().isEmpty()) {
                continue;
            }

            SiteSetting entity = new SiteSetting();
            entity.setSettingKey(key);
            entity.setSettingValue(value.trim());

            LambdaQueryWrapper<SiteSetting> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(SiteSetting::getSettingKey, key);
            SiteSetting existing = siteSettingMapper.selectOne(wrapper);

            if (existing != null) {
                siteSettingMapper.update(entity, wrapper);
            } else {
                siteSettingMapper.insert(entity);
            }
        }
    }
}
