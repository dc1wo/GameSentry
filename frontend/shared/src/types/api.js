/**
 * 统一 API 响应结构与分页结构（与 docs/design/07.API接口设计.md 一致）。
 * 所有 ID 为十进制字符串；时间为 ISO 8601 UTC 字符串。
 */
/** 常量：业务错误码（稳定字符串，与后端 ErrorCode 枚举一致） */
export const ErrorCode = {
    OK: 'OK',
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    UNAUTHENTICATED: 'UNAUTHENTICATED',
    TOKEN_EXPIRED: 'TOKEN_EXPIRED',
    FORBIDDEN: 'FORBIDDEN',
    RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
    CONFLICT: 'CONFLICT',
    RATE_LIMITED: 'RATE_LIMITED',
    INTERNAL_ERROR: 'INTERNAL_ERROR',
    SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
};
