package com.blog.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.blog.common.BusinessException;
import com.blog.common.R;
import com.blog.common.ResultCode;
import com.blog.dto.ChangePasswordDTO;
import com.blog.dto.UpdateProfileDTO;
import com.blog.entity.User;
import com.blog.mapper.UserMapper;
import com.blog.security.JwtUserDetails;
import com.blog.vo.UserVO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

/**
 * 账号设置 API
 * <p>
 * 提供当前登录用户的个人信息查看/修改和密码修改功能。
 * 注意：该 Controller 直接注入 UserMapper 而非 Service 层，属于架构瑕疵，
 * 理想情况应抽取 AccountService 统一封装。
 * </p>
 */
@Tag(name = "账号设置", description = "个人信息与密码管理")
@RestController
@RequestMapping("/api/admin/account")
@RequiredArgsConstructor
public class AccountController {

    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    /**
     * 从 SecurityContext 中获取当前登录用户信息
     *
     * @return 当前用户的 JWT 身份信息
     * @throws BusinessException 如果未认证或 Principal 类型不匹配
     */
    private JwtUserDetails getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof JwtUserDetails)) {
            throw new BusinessException(ResultCode.UNAUTHORIZED);
        }
        return (JwtUserDetails) auth.getPrincipal();
    }

    /**
     * Entity 转 VO（脱敏：不返回 password 字段）
     *
     * @param user 用户实体
     * @return 用户视图对象
     */
    private UserVO toVO(User user) {
        UserVO vo = new UserVO();
        vo.setId(user.getId());
        vo.setUsername(user.getUsername());
        vo.setNickname(user.getNickname());
        vo.setAvatar(user.getAvatar());
        vo.setRole(user.getRole());
        vo.setStatus(user.getStatus());
        vo.setCreatedAt(user.getCreatedAt());
        return vo;
    }

    @Operation(summary = "获取当前用户信息")
    @GetMapping("/profile")
    public R<UserVO> getProfile() {
        JwtUserDetails current = getCurrentUser();
        User user = userMapper.selectById(current.getUserId());
        return R.ok(toVO(user));
    }

    @Operation(summary = "更新个人信息（用户名、昵称、头像）")
    @PutMapping("/profile")
    public R<UserVO> updateProfile(@Valid @RequestBody UpdateProfileDTO dto) {
        JwtUserDetails current = getCurrentUser();
        User user = userMapper.selectById(current.getUserId());

        if (dto.getUsername() != null && !dto.getUsername().isEmpty()) {
            String newUsername = dto.getUsername().trim();
            if (newUsername.length() < 3 || newUsername.length() > 20) {
                throw new BusinessException(400, "用户名长度为 3-20 个字符");
            }
            // 校验用户名格式：字母、数字、下划线
            if (!newUsername.matches("^[a-zA-Z0-9_]+$")) {
                throw new BusinessException(400, "用户名只能包含字母、数字和下划线");
            }
            // 校验是否已被其他用户占用
            if (!newUsername.equals(user.getUsername())) {
                User existing = userMapper.selectOne(
                    new LambdaQueryWrapper<User>().eq(User::getUsername, newUsername)
                );
                if (existing != null) {
                    throw new BusinessException(400, "用户名已被占用");
                }
            }
            user.setUsername(newUsername);
        }
        if (dto.getNickname() != null) {
            user.setNickname(dto.getNickname());
        }
        if (dto.getAvatar() != null) {
            user.setAvatar(dto.getAvatar());
        }

        userMapper.updateById(user);
        return R.ok(toVO(user));
    }

    @Operation(summary = "修改密码")
    @PutMapping("/password")
    public R<Void> changePassword(@Valid @RequestBody ChangePasswordDTO dto) {
        JwtUserDetails current = getCurrentUser();
        User user = userMapper.selectById(current.getUserId());

        if (!passwordEncoder.matches(dto.getOldPassword(), user.getPassword())) {
            throw new BusinessException(ResultCode.PASSWORD_ERROR);
        }

        user.setPassword(passwordEncoder.encode(dto.getNewPassword()));
        userMapper.updateById(user);

        return R.ok("密码修改成功，请重新登录", null);
    }
}
