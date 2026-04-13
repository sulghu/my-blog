package com.blog.controller;

import com.blog.common.R;
import com.blog.service.SiteSettingService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 站点设置管理控制器（需要 JWT 认证）
 * <p>
 * 提供站点设置的查看和批量更新接口，仅管理员可操作。
 * 支持动态配置站点名称、Logo、页脚文案、社交链接等。
 * </p>
 */
@RestController
@RequestMapping("/api/admin/site-settings")
@RequiredArgsConstructor
public class AdminSiteSettingController {

    private final SiteSettingService siteSettingService;

    /**
     * 获取所有站点设置
     */
    @GetMapping
    public R<Map<String, String>> getAll() {
        return R.ok(siteSettingService.getAll());
    }

    /**
     * 批量更新站点设置
     */
    @PutMapping
    public R<Void> batchUpdate(@RequestBody Map<String, String> settings) {
        siteSettingService.batchUpdate(settings);
        return R.ok();
    }
}
