package com.blog.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.blog.common.BusinessException;
import com.blog.common.ResultCode;
import com.blog.dto.LoginDTO;
import com.blog.entity.User;
import com.blog.mapper.UserMapper;
import com.blog.service.AuthService;
import com.blog.utils.JwtUtil;
import com.blog.utils.LoginRateLimiter;
import com.blog.vo.LoginVO;
import com.blog.vo.UserVO;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * 认证服务实现
 * <p>
 * 处理用户登录流程：查询用户 → 校验密码 → 校验状态 → 生成 JWT。
 * 内置登录限流，防止暴力破解，通过 {@link LoginRateLimiter} 实现滑动窗口限流。
 * </p>
 */
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final LoginRateLimiter loginRateLimiter;

    @Override
    public LoginVO login(LoginDTO dto, String clientIp) {
        // 限流检查（基于 IP）
        String rateLimitKey = "login:" + clientIp;
        if (loginRateLimiter.isLimited(rateLimitKey)) {
            int lockMinutes = loginRateLimiter.getLockMinutes();
            throw new BusinessException(ResultCode.TOO_MANY_REQUESTS.getCode(),
                    "登录失败次数过多，请 " + lockMinutes + " 分钟后再试");
        }

        // 查询用户
        User user = userMapper.selectOne(
                new LambdaQueryWrapper<User>().eq(User::getUsername, dto.getUsername())
        );
        if (user == null) {
            loginRateLimiter.recordFailure(rateLimitKey);
            int remaining = loginRateLimiter.getRemainingAttempts(rateLimitKey);
            throw new BusinessException(ResultCode.USER_NOT_FOUND.getCode(),
                    "用户不存在（剩余尝试次数: " + remaining + "）");
        }

        // 校验密码
        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            loginRateLimiter.recordFailure(rateLimitKey);
            int remaining = loginRateLimiter.getRemainingAttempts(rateLimitKey);
            throw new BusinessException(ResultCode.PASSWORD_ERROR.getCode(),
                    "密码错误（剩余尝试次数: " + remaining + "）");
        }

        // 校验状态
        if (user.getStatus() != 1) {
            throw new BusinessException(ResultCode.ACCOUNT_DISABLED);
        }

        // 登录成功，清除限流记录
        loginRateLimiter.recordSuccess(rateLimitKey);

        // 生成 token
        String token = jwtUtil.generateToken(user.getId(), user.getUsername(), user.getRole());

        // 构建响应
        LoginVO loginVO = new LoginVO();
        loginVO.setToken(token);
        loginVO.setExpiresIn(jwtUtil.getExpiration());

        UserVO userVO = new UserVO();
        userVO.setId(user.getId());
        userVO.setUsername(user.getUsername());
        userVO.setNickname(user.getNickname());
        userVO.setAvatar(user.getAvatar());
        userVO.setRole(user.getRole());
        userVO.setStatus(user.getStatus());
        userVO.setCreatedAt(user.getCreatedAt());
        loginVO.setUser(userVO);

        return loginVO;
    }
}
