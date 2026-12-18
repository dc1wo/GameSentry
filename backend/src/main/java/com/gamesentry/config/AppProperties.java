package com.gamesentry.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * 平台业务配置属性（配置文件 application.yml + 环境变量注入）。
 * 密钥类配置仅通过环境变量提供，不写入代码仓库。
 */
@ConfigurationProperties(prefix = "app")
public record AppProperties(String timezone, Llm llm) {

    public record Llm(int gachaPlanDailyLimitDefault, int luckDailyLimit) {
    }
}
