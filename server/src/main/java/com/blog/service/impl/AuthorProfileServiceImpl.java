package com.blog.service.impl;

import com.blog.entity.AuthorProfile;
import com.blog.mapper.AuthorProfileMapper;
import com.blog.service.AuthorProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * 作者个人资料服务实现
 * <p>
 * author_profile 表为单行设计（全局唯一一条记录，id=1）。
 * 首次获取时若表为空，自动 INSERT 一条空白记录。
 * 更新采用增量策略：只 SET 非 null 的字段。
 * </p>
 */
@Service
@RequiredArgsConstructor
public class AuthorProfileServiceImpl implements AuthorProfileService {

    private final AuthorProfileMapper authorProfileMapper;

    /**
     * 获取作者个人资料
     * <p>若表为空则自动创建一条空白记录</p>
     */
    @Override
    public AuthorProfile getProfile() {
        AuthorProfile profile = authorProfileMapper.selectById(1L);
        if (profile == null) {
            // 首次访问，创建空白记录
            profile = new AuthorProfile();
            profile.setId(1L);
            authorProfileMapper.insert(profile);
        }
        return profile;
    }

    /**
     * 更新作者个人资料（增量更新）
     * <p>遍历所有字段，将非 null 字段写入 UPDATE SET 子句。
     * 若所有字段均为 null，则不执行更新。</p>
     */
    @Override
    public AuthorProfile updateProfile(AuthorProfile profile) {
        // 确保记录存在
        AuthorProfile existing = getProfile();

        // 增量更新：只设置非 null 字段
        boolean updated = false;
        if (profile.getAvatarUrl() != null) {
            existing.setAvatarUrl(profile.getAvatarUrl());
            updated = true;
        }
        if (profile.getAuthorName() != null) {
            existing.setAuthorName(profile.getAuthorName());
            updated = true;
        }
        if (profile.getAuthorTitle() != null) {
            existing.setAuthorTitle(profile.getAuthorTitle());
            updated = true;
        }
        if (profile.getBio() != null) {
            existing.setBio(profile.getBio());
            updated = true;
        }
        if (profile.getTechStack() != null) {
            existing.setTechStack(profile.getTechStack());
            updated = true;
        }
        if (profile.getEmail() != null) {
            existing.setEmail(profile.getEmail());
            updated = true;
        }
        if (profile.getLocation() != null) {
            existing.setLocation(profile.getLocation());
            updated = true;
        }
        if (profile.getGithubUrl() != null) {
            existing.setGithubUrl(profile.getGithubUrl());
            updated = true;
        }

        if (updated) {
            authorProfileMapper.updateById(existing);
        }
        return existing;
    }
}
