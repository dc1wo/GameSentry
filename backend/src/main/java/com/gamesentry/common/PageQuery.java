package com.gamesentry.common;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

/**
 * 列表接口统一分页查询参数：page 起始值 1，pageSize 默认 20、最大 100。
 */
public record PageQuery(
        @Min(value = 1, message = "page 必须大于等于 1") int page,
        @Min(value = 1, message = "pageSize 必须大于等于 1")
        @Max(value = 100, message = "pageSize 最大为 100") int pageSize) {

    public static final int DEFAULT_PAGE = 1;
    public static final int DEFAULT_PAGE_SIZE = 20;
    public static final int MAX_PAGE_SIZE = 100;

    public PageQuery {
        if (page < 1) {
            page = DEFAULT_PAGE;
        }
        if (pageSize < 1) {
            pageSize = DEFAULT_PAGE_SIZE;
        }
        if (pageSize > MAX_PAGE_SIZE) {
            pageSize = MAX_PAGE_SIZE;
        }
    }

    public static PageQuery of(Integer page, Integer pageSize) {
        return new PageQuery(
                page == null ? DEFAULT_PAGE : page,
                pageSize == null ? DEFAULT_PAGE_SIZE : pageSize);
    }

    /** MyBatis-Plus 分页页码（从 1 开始）。 */
    public long offset() {
        return (long) (page - 1) * pageSize;
    }
}
