package com.blog.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.blog.entity.SiteSetting;
import org.apache.ibatis.annotations.Mapper;

/**
 * 站点设置 Mapper 接口
 * <p>继承 MyBatis-Plus BaseMapper，自动获得 CRUD 方法，无自定义 SQL</p>
 */
@Mapper
public interface SiteSettingMapper extends BaseMapper<SiteSetting> {
}
