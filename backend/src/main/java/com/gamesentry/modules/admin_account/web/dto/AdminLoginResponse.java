package com.gamesentry.modules.admin_account.web.dto;

/**
 * 管理端登录成功响应：返回 Access Token 与账号资料。
 * Refresh Token 通过 HttpOnly Cookie 下发，不在响应体返回。
 */
public record AdminLoginResponse(String accessToken, String tokenType, long expiresIn, AdminProfileResponse admin) {
}
