package com.gamesentry.security;

import com.gamesentry.common.BusinessException;
import com.gamesentry.common.ErrorCode;
import com.gamesentry.security.JwtTokenService.JwtPrincipal;
import java.util.Optional;
import org.springframework.stereotype.Component;

/**
 * 当前请求身份上下文：从安全上下文读取已认证主体；用户端/管理端接口统一从这里取当前账号。
 */
@Component
public class CurrentUserContext {

    private static final ThreadLocal<JwtPrincipal> HOLDER = new ThreadLocal<>();

    public void set(JwtPrincipal principal) {
        HOLDER.set(principal);
    }

    public void clear() {
        HOLDER.remove();
    }

    public Optional<JwtPrincipal> current() {
        return Optional.ofNullable(HOLDER.get());
    }

    /** 当前用户（用户端令牌）；未认证抛出 UNAUTHENTICATED。 */
    public long requireUserId() {
        JwtPrincipal principal = requirePrincipal(JwtTokenService.TOKEN_TYPE_USER);
        return principal.accountId();
    }

    /** 当前后台账号（管理端令牌）；未认证抛出 UNAUTHENTICATED。 */
    public long requireAdminId() {
        JwtPrincipal principal = requirePrincipal(JwtTokenService.TOKEN_TYPE_ADMIN);
        return principal.accountId();
    }

    private JwtPrincipal requirePrincipal(String expectedType) {
        JwtPrincipal principal = HOLDER.get();
        if (principal == null) {
            throw new BusinessException(ErrorCode.UNAUTHENTICATED);
        }
        if (!expectedType.equals(principal.accountType())) {
            // 双端令牌互不通用：用户令牌不可调用管理端接口，反之亦然
            throw new BusinessException(ErrorCode.FORBIDDEN);
        }
        return principal;
    }
}
