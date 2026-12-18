package com.gamesentry.modules.admin_account.web.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * 管理端登录请求。
 */
public record AdminLoginRequest(
        @NotBlank(message = "后台账号不能为空") String username,
        @NotBlank(message = "密码不能为空") String password) {
}
