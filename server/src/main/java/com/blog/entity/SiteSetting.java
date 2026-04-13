package com.blog.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 站点设置实体
 * <p>
 * 对应数据库 site_setting 表，采用 KV 键值对存储。
 * 主键为 settingKey（字符串类型），不使用自增 ID。
 * 用于存储站点名称、Logo、页脚文案、社交链接等动态配置。
 * </p>
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("site_setting")
public class SiteSetting extends BaseEntity {

    /** 设置键名（主键，如 "siteName"、"siteLogo"） */
    @TableId(type = IdType.INPUT)
    private String settingKey;

    /** 设置值 */
    private String settingValue;
}
