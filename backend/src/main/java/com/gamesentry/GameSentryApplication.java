package com.gamesentry;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * GameSentry 模块化单体应用入口。
 * 启用异步任务（历史抽卡记录同步等）与定时任务（采集、提醒扫描等）。
 */
@SpringBootApplication
@ConfigurationPropertiesScan
@MapperScan("com.gamesentry.modules.*.repository")
@EnableAsync
@EnableScheduling
public class GameSentryApplication {

    public static void main(String[] args) {
        SpringApplication.run(GameSentryApplication.class, args);
    }
}
