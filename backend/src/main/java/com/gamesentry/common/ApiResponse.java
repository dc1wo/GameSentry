package com.gamesentry.common;

import java.util.List;
import java.util.UUID;

/**
 * 统一响应结构（遵循 docs/rules/api-rules.md）：
 * code=OK 表示业务成功；失败时 code 为稳定业务错误码，data 一般为 null，
 * 参数校验错误时 data 可携带字段级错误明细。HTTP 状态码与业务结果语义保持一致。
 */
public record ApiResponse<T>(String code, String message, T data, String requestId) {

    public static final String CODE_OK = "OK";
    public static final String MESSAGE_OK = "success";

    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(CODE_OK, MESSAGE_OK, data, newRequestId());
    }

    public static ApiResponse<Void> ok() {
        return ok(null);
    }

    public static <T> ApiResponse<T> error(String code, String message, T data) {
        return new ApiResponse<>(code, message, data, newRequestId());
    }

    public static ApiResponse<Void> error(String code, String message) {
        return error(code, message, null);
    }

    /** 参数校验错误响应体：字段级错误明细。 */
    public record FieldErrors(List<FieldError> fieldErrors) {
        public record FieldError(String field, String message) {
        }
    }

    private static String newRequestId() {
        return UUID.randomUUID().toString();
    }
}
