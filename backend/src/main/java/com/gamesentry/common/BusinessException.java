package com.gamesentry.common;

/**
 * 业务异常：携带稳定错误码与面向用户的提示信息。
 * 异常消息不得包含 SQL、堆栈、内部路径、密钥等敏感信息。
 */
public class BusinessException extends RuntimeException {

    private final ErrorCode errorCode;

    public BusinessException(ErrorCode errorCode) {
        super(errorCode.getCode());
        this.errorCode = errorCode;
    }

    public BusinessException(ErrorCode errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
    }

    public ErrorCode getErrorCode() {
        return errorCode;
    }
}
