package com.blog.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 用户实体
 * <p>对应数据库 user 表，存储管理员账号信息</p>
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("user")
public class User extends BaseEntity {

    /** 用户 ID（自增主键） */
    @TableId(type = IdType.AUTO)
    private Long id;

    /** 用户名（唯一） */
    private String username;

    /** 密码（BCrypt 加密存储） */
    private String password;

    /** 昵称（用于前端展示） */
    private String nickname;

    /** 头像 URL */
    private String avatar;

    /** 角色：admin */
    private String role;

    /** 状态：1-启用 0-禁用 */
    private Integer status;
}
