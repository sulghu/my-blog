package com.blog.controller;

import com.blog.common.R;
import com.blog.entity.AuthorProfile;
import com.blog.service.AuthorProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

/**
 * 作者资料管理控制器（需要 JWT 认证）
 * <p>
 * 提供作者个人资料的查看和更新接口，仅管理员可操作。
 * 与 AccountController（账户安全信息）职责分离：
 * <ul>
 *   <li>AccountController — 用户名、昵称、密码</li>
 *   <li>AdminAuthorProfileController — 头像、作者名、简介、技术栈等展示信息</li>
 * </ul>
 * </p>
 */
@RestController
    @RequestMapping("/api/admin/author-profile")
    @RequiredArgsConstructor
            public class AdminAuthorProfileController {

    private final AuthorProfileService authorProfileService;

    /**
     * 获取作者个人资料
     *
     * @return 作者个人资料
     */
    @GetMapping
    public R<AuthorProfile> getProfile() {
        return R.ok(authorProfileService.getProfile());
    }

    /**
     * 更新作者个人资料（增量更新，只更新非 null 字段）
     *
     * @param profile 包含待更新字段的对象
     * @return 更新后的完整资料
     */
    @PutMapping
    public R<AuthorProfile> updateProfile(@RequestBody AuthorProfile profile) {
        return R.ok(authorProfileService.updateProfile(profile));
    }
}
