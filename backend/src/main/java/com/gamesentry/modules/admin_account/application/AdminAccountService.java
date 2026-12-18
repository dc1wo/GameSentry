package com.gamesentry.modules.admin_account.application;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.gamesentry.common.BusinessException;
import com.gamesentry.common.ErrorCode;
import com.gamesentry.modules.admin_account.domain.AdminAccount;
import com.gamesentry.modules.admin_account.repository.AdminAccountMapper;
import com.gamesentry.modules.admin_account.web.dto.AdminProfileResponse;
import com.gamesentry.security.JwtTokenService;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * 后台账号应用服务：登录认证、账号查询。
 * 登录校验统一返回 INVALID_CREDENTIALS，不区分账号不存在与密码错误，避免账号枚举。
 */
@Service
public class AdminAccountService {

    private final AdminAccountMapper adminAccountMapper;
    private final JwtTokenService jwtTokenService;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AdminAccountService(AdminAccountMapper adminAccountMapper, JwtTokenService jwtTokenService) {
        this.adminAccountMapper = adminAccountMapper;
        this.jwtTokenService = jwtTokenService;
    }

    /**
     * 后台账号登录：校验账号密码并签发 Access Token。
     *
     * @return [token, account]
     */
    public LoginResult login(String username, String password) {
        AdminAccount account = adminAccountMapper.selectOne(
                new LambdaQueryWrapper<AdminAccount>().eq(AdminAccount::getUsername, username));

        if (account == null || !passwordEncoder.matches(password, account.getPasswordHash())) {
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS, "账号或密码错误");
        }
        if ("disabled".equals(account.getStatus())) {
            throw new BusinessException(ErrorCode.ACCOUNT_DISABLED, "账号已停用，请联系管理员");
        }

        // 更新最近登录时间
        account.setLastLoginAt(Instant.now());
        adminAccountMapper.updateById(account);

        // 签发 JWT：载荷仅含账号 ID、令牌类型、会话 ID、令牌版本、角色
        String sessionId = UUID.randomUUID().toString();
        String token = jwtTokenService.createAccessToken(
                account.getId(), JwtTokenService.TOKEN_TYPE_ADMIN, sessionId, 0L,
                List.of(account.getRole()));

        return new LoginResult(token, account);
    }

    /** 查询后台账号资料（不含密码哈希）。 */
    public AdminProfileResponse getProfile(Long adminId) {
        AdminAccount account = adminAccountMapper.selectById(adminId);
        if (account == null) {
            throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "账号不存在");
        }
        return toProfile(account);
    }

    public static AdminProfileResponse toProfile(AdminAccount account) {
        return new AdminProfileResponse(
                account.getId(),
                account.getUsername(),
                account.getDisplayName(),
                account.getRole(),
                account.getStatus(),
                account.getLastLoginAt(),
                account.getCreatedAt(),
                account.getUpdatedAt());
    }

    public record LoginResult(String accessToken, AdminAccount account) {
    }
}
