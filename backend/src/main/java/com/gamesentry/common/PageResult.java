package com.gamesentry.common;

import java.util.List;

/**
 * 统一分页结构：items + page + pageSize + total。
 * page 起始值 1；pageSize 默认 20，最大 100（接口层校验）。
 */
public record PageResult<T>(List<T> items, int page, int pageSize, long total) {

    public static <T> PageResult<T> of(List<T> items, int page, int pageSize, long total) {
        return new PageResult<>(items, page, pageSize, total);
    }

    public static <T> PageResult<T> empty(int page, int pageSize) {
        return new PageResult<>(List.of(), page, pageSize, 0L);
    }
}
