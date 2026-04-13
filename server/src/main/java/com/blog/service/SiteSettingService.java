package com.blog.service;

import java.util.Map;

public interface SiteSettingService {

    /**
     * 公开：获取所有站点设置
     */
    Map<String, String> getAll();

    /**
     * 管理：批量更新站点设置
     */
    void batchUpdate(Map<String, String> settings);
}
