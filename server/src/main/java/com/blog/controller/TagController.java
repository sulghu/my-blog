package com.blog.controller;

import com.blog.common.R;
import com.blog.service.TagService;
import com.blog.vo.TagVO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 公开标签 API
 */
@Tag(name = "公开标签", description = "标签查询接口（无需认证）")
@RestController
@RequestMapping("/api/tags")
@RequiredArgsConstructor
public class TagController {

    private final TagService tagService;

    @Operation(summary = "查询所有标签")
    @GetMapping
    public R<List<TagVO>> list() {
        return R.ok(tagService.listAll());
    }
}
