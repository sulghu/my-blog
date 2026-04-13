package com.blog.controller;

import com.blog.common.R;
import com.blog.dto.TagDTO;
import com.blog.service.TagService;
import com.blog.vo.TagVO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

/**
 * 管理端标签 API
 */
@Tag(name = "管理-标签", description = "标签管理接口（需要 JWT 认证）")
@SecurityRequirement(name = "Bearer Token")
@RestController
@RequestMapping("/api/admin/tags")
@RequiredArgsConstructor
public class AdminTagController {

    private final TagService tagService;

    @Operation(summary = "查询所有标签")
    @GetMapping
    public R<List<TagVO>> list() {
        return R.ok(tagService.list());
    }

    @Operation(summary = "根据 ID 查询标签")
    @GetMapping("/{id}")
    public R<TagVO> getById(@Parameter(description = "标签 ID") @PathVariable Long id) {
        return R.ok(tagService.getById(id));
    }

    @Operation(summary = "创建标签")
    @PostMapping
    public R<Long> create(@Valid @RequestBody TagDTO dto) {
        Long id = tagService.create(dto);
        return R.ok("创建成功", id);
    }

    @Operation(summary = "更新标签")
    @PutMapping("/{id}")
    public R<Void> update(@Parameter(description = "标签 ID") @PathVariable Long id,
                          @Valid @RequestBody TagDTO dto) {
        tagService.update(id, dto);
        return R.ok();
    }

    @Operation(summary = "删除标签")
    @DeleteMapping("/{id}")
    public R<Void> delete(@Parameter(description = "标签 ID") @PathVariable Long id) {
        tagService.delete(id);
        return R.ok("删除成功", null);
    }
}
