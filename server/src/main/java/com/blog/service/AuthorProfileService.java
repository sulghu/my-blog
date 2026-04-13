package com.blog.service;

import com.blog.entity.AuthorProfile;

/**
 * 作者个人资料服务接口
 * <p>
 * author_profile 表为单行设计（全局唯一一条记录），
 * 提供「获取」和「更新」两个操作。
 * 首次获取时若表为空则自动创建一条空白记录。
 * </p>
 */
public interface AuthorProfileService {

    /**
     * 获取作者个人资料
     * <p>若表为空则自动创建一条空白记录并返回</p>
     *
     * @return 作者个人资料实体
     */
    AuthorProfile getProfile();

    /**
     * 更新作者个人资料
     * <p>采用增量更新：只更新非 null 的字段，null 字段保持原值不变</p>
     *
     * @param profile 包含待更新字段的对象（null 字段会被忽略）
     * @return 更新后的完整资料
     */
    AuthorProfile updateProfile(AuthorProfile profile);
}
