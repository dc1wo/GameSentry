package com.gamesentry.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * JWT 令牌配置：Access Token 短时效（默认 15 分钟），Refresh Token 7 天（HttpOnly Cookie）。
 * secret 必须通过环境变量 JWT_SECRET 注入，禁止将生产密钥写入代码仓库。
 */
@ConfigurationProperties(prefix = "jwt")
public record JwtProperties(String secret, long accessTokenTtlSeconds, long refreshTokenTtlSeconds, String issuer) {
}
