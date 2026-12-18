/**
 * 统一 API 响应结构与分页结构（与 docs/design/07.API接口设计.md 一致）。
 * 所有 ID 为十进制字符串；时间为 ISO 8601 UTC 字符串。
 */

/** 统一响应包裹 */
export interface ApiResponse<T = unknown> {
  code: string
  message: string
  data: T
  requestId: string
}

/** 参数校验字段错误明细 */
export interface FieldError {
  field: string
  message: string
}

/** 统一分页结果 */
export interface PageResult<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
}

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
} as const

/** 用户资料（对应 users 表 / UserProfile DTO） */
export interface UserProfile {
  id: string
  email: string
  nickname: string
  activeBanUntil: string | null
  activeMuteUntil: string | null
  createdAt: string
}
