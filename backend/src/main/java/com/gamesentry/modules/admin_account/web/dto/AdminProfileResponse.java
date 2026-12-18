package com.gamesentry.modules.admin_account.web.dto;

import java.time.Instant;

/**
 * 后台账号资料响应（不含密码哈希等敏感信息）。
 */
public record AdminProfileResponse(
        Long id,
        String username,
        String displayName,
        String role,
        String status,
        Instant lastLoginAt,
        Instant createdAt,
        Instant updatedAt) {
}
