package com.blog.controller;

import com.blog.common.R;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * 文件上传控制器（需要 JWT 认证）
 * <p>
 * 目前仅支持图片上传，限制：
 * <ul>
 *   <li>允许格式：JPG、PNG、GIF、WebP</li>
 *   <li>文件大小上限：5MB</li>
 *   <li>存储方式：按年/月分目录，UUID 生成唯一文件名防止冲突</li>
 * </ul>
 * 返回可访问的相对路径 URL（如 /uploads/2026/04/xxx.jpg）。
 * </p>
 */
@Slf4j
@RestController
@RequestMapping("/api/admin/upload")
public class UploadController {

    /** 文件上传存储路径（默认 ./uploads/） */
    @Value("${upload.path:./uploads/}")
    private String uploadPath;

    /** 允许的图片 MIME 类型白名单 */
    private static final Set<String> ALLOWED_TYPES = new HashSet<>(
            Arrays.asList("image/jpeg", "image/png", "image/gif", "image/webp")
    );

    @PostMapping("/image")
    public R<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) {
        // 校验文件类型
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            return R.fail("不支持的图片格式，仅支持 JPG/PNG/GIF/WebP");
        }

        // 校验文件大小（5MB）
        if (file.getSize() > 5 * 1024 * 1024) {
            return R.fail("图片大小不能超过 5MB");
        }

        // 按日期分目录存储
        String dateDir = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy/MM"));
        String dirPath = uploadPath + dateDir + "/";
        File dir = new File(dirPath);
        if (!dir.exists()) {
            dir.mkdirs();
        }

        // 生成唯一文件名
        String originalName = file.getOriginalFilename();
        String ext = "";
        if (originalName != null && originalName.contains(".")) {
            ext = originalName.substring(originalName.lastIndexOf("."));
        }
        String fileName = UUID.randomUUID().toString().replace("-", "") + ext;

        try {
            file.transferTo(new File(dirPath + fileName));
        } catch (IOException e) {
            log.error("文件上传失败", e);
            return R.fail("文件上传失败");
        }

        // 返回访问 URL
        String url = "/uploads/" + dateDir + "/" + fileName;
        Map<String, String> data = new HashMap<>();
        data.put("url", url);
        data.put("filename", fileName);

        return R.ok(data);
    }
}
