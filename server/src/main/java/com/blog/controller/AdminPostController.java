package com.blog.controller;

import com.blog.common.BusinessException;
import com.blog.common.PageVO;
import com.blog.common.R;
import com.blog.common.ResultCode;
import com.blog.dto.PostDTO;
import com.blog.security.JwtUserDetails;
import com.blog.service.PostService;
import com.blog.vo.PostVO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

/**
 * 管理端文章 API
 */
@Tag(name = "管理-文章", description = "文章管理接口（需要 JWT 认证）")
@SecurityRequirement(name = "Bearer Token")
@RestController
@RequestMapping("/api/admin/posts")
@RequiredArgsConstructor
public class AdminPostController {

    private final PostService postService;

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof JwtUserDetails)) {
            throw new BusinessException(ResultCode.UNAUTHORIZED);
        }
        return ((JwtUserDetails) auth.getPrincipal()).getUserId();
    }

    @Operation(summary = "分页查询所有文章")
    @GetMapping
    public R<PageVO<PostVO>> list(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "状态过滤：draft/published") @RequestParam(required = false) String status) {
        return R.ok(postService.listAll(page, size, status));
    }

    @Operation(summary = "根据 ID 查询文章")
    @GetMapping("/{id}")
    public R<PostVO> getById(@Parameter(description = "文章 ID") @PathVariable Long id) {
        return R.ok(postService.getById(id));
    }

    @Operation(summary = "创建文章")
    @PostMapping
    public R<Long> create(@Valid @RequestBody PostDTO dto) {
        Long id = postService.create(dto, getCurrentUserId());
        return R.ok("创建成功", id);
    }

    @Operation(summary = "更新文章")
    @PutMapping("/{id}")
    public R<Void> update(@Parameter(description = "文章 ID") @PathVariable Long id,
                          @Valid @RequestBody PostDTO dto) {
        postService.update(id, dto);
        return R.ok();
    }

    @Operation(summary = "删除文章")
    @DeleteMapping("/{id}")
    public R<Void> delete(@Parameter(description = "文章 ID") @PathVariable Long id) {
        postService.delete(id);
        return R.ok("删除成功", null);
    }
}
