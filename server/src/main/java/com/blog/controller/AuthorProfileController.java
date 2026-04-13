package com.blog.controller;

import com.blog.common.R;
import com.blog.entity.AuthorProfile;
import com.blog.service.AuthorProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

/**
 * 作者资料控制器 - 公开接口
 * <p>供前台展示使用，返回作者个人信息（头像、名称、简介等）</p>
 */
@RestController
@RequestMapping("/api/author-profile")
@RequiredArgsConstructor
public class AuthorProfileController {

    private final AuthorProfileService authorProfileService;

    /**
     * 获取作者个人资料（公开）
     *
     * @return 作者个人资料
     */
    @GetMapping
    public R<AuthorProfile> getProfile() {
        return R.ok(authorProfileService.getProfile());
    }
}
