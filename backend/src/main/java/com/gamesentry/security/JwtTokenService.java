package com.gamesentry.security;

import com.gamesentry.config.JwtProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.List;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

/**
 * JWT 令牌签发与解析：Access Token 短时效（默认 15 分钟），载荷仅含账号 ID、令牌类型、会话 ID、令牌版本等必要标识。
 * 敏感信息（密码、官方凭证）不得写入载荷；令牌仅通过 Authorization 头传递，不放入 URL 查询参数。
 */
@Service
public class JwtTokenService {

    public static final String CLAIM_TOKEN_TYPE = "typ";
    public static final String CLAIM_SESSION_ID = "sid";
    public static final String CLAIM_TOKEN_VERSION = "ver";
    public static final String CLAIM_ROLES = "roles";

    public static final String TOKEN_TYPE_USER = "user";
    public static final String TOKEN_TYPE_ADMIN = "admin";

    private final JwtProperties properties;
    private final SecretKey secretKey;

    public JwtTokenService(JwtProperties properties) {
        this.properties = properties;
        this.secretKey = Keys.hmacShaKeyFor(properties.secret().getBytes(StandardCharsets.UTF_8));
    }

    /** 签发访问令牌；accountType 取 {@link #TOKEN_TYPE_USER} 或 {@link #TOKEN_TYPE_ADMIN}。 */
    public String createAccessToken(long accountId, String accountType, String sessionId, long tokenVersion,
                                    List<String> roles) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + properties.accessTokenTtlSeconds() * 1000L);
        return Jwts.builder()
                .subject(Long.toString(accountId))
                .issuer(properties.issuer())
                .claim(CLAIM_TOKEN_TYPE, accountType)
                .claim(CLAIM_SESSION_ID, sessionId)
                .claim(CLAIM_TOKEN_VERSION, tokenVersion)
                .claim(CLAIM_ROLES, roles == null ? List.of() : roles)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(secretKey)
                .compact();
    }

    /**
     * 解析并校验访问令牌；解析失败（过期、签名错误等）返回 null，由调用方决定返回 TOKEN_EXPIRED 或 UNAUTHENTICATED。
     */
    public JwtPrincipal parseAccessToken(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(secretKey)
                    .requireIssuer(properties.issuer())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            long accountId = Long.parseLong(claims.getSubject());
            String accountType = claims.get(CLAIM_TOKEN_TYPE, String.class);
            String sessionId = claims.get(CLAIM_SESSION_ID, String.class);
            long tokenVersion = claims.get(CLAIM_TOKEN_VERSION, Number.class).longValue();
            @SuppressWarnings("unchecked")
            List<String> roles = claims.get(CLAIM_ROLES, List.class);
            return new JwtPrincipal(accountId, accountType, sessionId, tokenVersion, roles);
        } catch (JwtException | IllegalArgumentException | NullPointerException ex) {
            return null;
        }
    }

    /** 令牌主体信息；tokenVersion 用于 Redis 会话失效校验（封禁/停用/改密后版本提升即失效）。 */
    public record JwtPrincipal(long accountId, String accountType, String sessionId, long tokenVersion,
                               List<String> roles) {
    }
}
