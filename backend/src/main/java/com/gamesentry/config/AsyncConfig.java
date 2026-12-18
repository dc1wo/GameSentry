package com.gamesentry.config;

import java.util.concurrent.Executor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

/**
 * 异步任务线程池：历史抽卡记录同步等后台任务使用（首期不引入 MQ，见架构 T-06）。
 * 线程池有界队列，避免异常场景下无限堆积任务。
 */
@Configuration
@EnableAsync
public class AsyncConfig {

    public static final String GAME_SYNC_EXECUTOR = "gameSyncExecutor";

    @Bean(name = GAME_SYNC_EXECUTOR)
    public Executor gameSyncExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(2);
        executor.setMaxPoolSize(4);
        executor.setQueueCapacity(100);
        executor.setThreadNamePrefix("game-sync-");
        executor.initialize();
        return executor;
    }
}
