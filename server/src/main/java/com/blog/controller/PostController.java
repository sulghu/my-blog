package com.blog.controller;

import com.blog.common.PageVO;
import com.blog.common.R;
import com.blog.service.PostService;
import com.blog.vo.PostVO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

/**
 * 公开文章 API
 */
@Tag(name = "公开文章", description = "文章查询接口（无需认证）")
@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @Operation(summary = "分页查询已发布文章")
    @GetMapping
    public R<PageVO<PostVO>> list(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int size) {
        return R.ok(postService.listPublished(page, size));
    }

    @Operation(summary = "根据 slug 查询文章详情")
    @GetMapping("/{slug}")
    public R<PostVO> getBySlug(@Parameter(description = "文章 slug") @PathVariable String slug) {
        return R.ok(postService.getBySlug(slug));
    }

    @Operation(summary = "根据标签 slug 查询文章列表")
    @GetMapping("/tag/{tagSlug}")
    public R<PageVO<PostVO>> listByTag(
            @Parameter(description = "标签 slug") @PathVariable String tagSlug,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int size) {
        return R.ok(postService.listByTagSlug(tagSlug, page, size));
    }
}
