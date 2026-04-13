package com.blog.controller;

import com.blog.common.R;
import com.blog.service.SiteSettingService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 站点设置控制器 - 公开接口
 */
@RestController
@RequestMapping("/api/site-settings")
@RequiredArgsConstructor
public class SiteSettingController {

    private final SiteSettingService siteSettingService;

    /**
     * 获取所有站点设置（公开）
     */
    @GetMapping
    public R<Map<String, String>> getAll() {
        return R.ok(siteSettingService.getAll());
    }
}
