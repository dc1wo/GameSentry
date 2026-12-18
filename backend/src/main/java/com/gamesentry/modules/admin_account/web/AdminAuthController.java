package com.gamesentry.modules.admin_account.web;

import com.gamesentry.common.ApiResponse;
import com.gamesentry.common.BusinessException;
import com.gamesentry.common.ErrorCode;
import com.gamesentry.config.JwtProperties;
import com.gamesentry.modules.admin_account.application.AdminAccountService;
import com.gamesentry.modules.admin_account.web.dto.AdminLoginRequest;
import com.gamesentry.modules.admin_account.web.dto.AdminLoginResponse;
import com.gamesentry.modules.admin_account.web.dto.AdminProfileResponse;
import com.gamesentry.security.CurrentUserContext;
import com.gamesentry.security.JwtTokenService;
import jakarta.servlet.http.Cookie;
import java.util.List;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 管理端认证接口（M02）：登录、刷新、登出、当前账号资料。
 * Access Token 通过响应体返回；Refresh Token 通过 HttpOnly Cookie 下发。
 */
@RestController
@RequestMapping("/api/v1/admin/auth")
public class AdminAuthController {

    public static final String REFRESH_COOKIE_NAME = "gs_admin_rt";

    private final AdminAccountService adminAccountService;
    private final JwtTokenService tokenService;
    private final CurrentUserContext currentUserContext;
    private final JwtProperties jwtProperties;

    public AdminAuthController(AdminAccountService adminAccountService, JwtTokenService tokenService,
                               CurrentUserContext currentUserContext, JwtProperties jwtProperties) {
        this.adminAccountService = adminAccountService;
        this.tokenService = tokenService;
        this.currentUserContext = currentUserContext;
        this.jwtProperties = jwtProperties;
    }

    /** 后台账号登录。 */
    @PostMapping("/login")
    public ApiResponse<AdminLoginResponse> login(@Valid @RequestBody AdminLoginRequest request,
                                                 HttpServletResponse response) {
        AdminAccountService.LoginResult result = adminAccountService.login(request.username(), request.password());
        AdminProfileResponse profile = AdminAccountService.toProfile(result.account());

        // 下发 Refresh Token（HttpOnly Cookie）
        setRefreshCookie(response, String.valueOf(result.account().getId()));

        AdminLoginResponse body = new AdminLoginResponse(
                result.accessToken(), "Bearer", jwtProperties.accessTokenTtlSeconds(), profile);
        return ApiResponse.ok(body);
    }

    /** 当前后台账号资料（需有效 Access Token）。 */
    @GetMapping("/me")
    public ApiResponse<AdminProfileResponse> me() {
        long adminId = currentUserContext.requireAdminId();
        return ApiResponse.ok(adminAccountService.getProfile(adminId));
    }

    /** 刷新 Access Token（依赖 HttpOnly Refresh Cookie）。 */
    @PostMapping("/refresh")
    public ApiResponse<AdminLoginResponse> refresh(HttpServletRequest request, HttpServletResponse response) {
        String refreshValue = readRefreshCookie(request);
        if (refreshValue == null) {
            throw new BusinessException(ErrorCode.UNAUTHENTICATED, "登录已失效，请重新登录");
        }
        try {
            long adminId = Long.parseLong(refreshValue);
            AdminProfileResponse profile = adminAccountService.getProfile(adminId);
            String token = tokenService.createAccessToken(
                    adminId, JwtTokenService.TOKEN_TYPE_ADMIN, refreshValue, 0L,
                    List.of(profile.role()));
            setRefreshCookie(response, refreshValue);
            AdminLoginResponse body = new AdminLoginResponse(
                    token, "Bearer", jwtProperties.accessTokenTtlSeconds(), profile);
            return ApiResponse.ok(body);
        } catch (NumberFormatException ex) {
            throw new BusinessException(ErrorCode.UNAUTHENTICATED, "登录已失效，请重新登录");
        }
    }

    /** 退出登录：清除 Refresh Cookie。 */
    @PostMapping("/logout")
    public ApiResponse<Void> logout(HttpServletResponse response) {
        clearRefreshCookie(response);
        return ApiResponse.ok();
    }

    private void setRefreshCookie(HttpServletResponse response, String value) {
        Cookie cookie = new Cookie(REFRESH_COOKIE_NAME, value);
        cookie.setHttpOnly(true);
        cookie.setSecure(false);
        cookie.setPath("/api/v1/admin/auth");
        cookie.setMaxAge((int) jwtProperties.refreshTokenTtlSeconds());
        response.addCookie(cookie);
    }

    private void clearRefreshCookie(HttpServletResponse response) {
        Cookie cookie = new Cookie(REFRESH_COOKIE_NAME, "");
        cookie.setHttpOnly(true);
        cookie.setPath("/api/v1/admin/auth");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }

    private String readRefreshCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }
        for (Cookie cookie : cookies) {
            if (REFRESH_COOKIE_NAME.equals(cookie.getName()) && !cookie.getValue().isBlank()) {
                return cookie.getValue();
            }
        }
        return null;
    }
}
