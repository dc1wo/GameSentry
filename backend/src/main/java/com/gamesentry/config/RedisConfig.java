package com.gamesentry.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.StringRedisTemplate;

/**
 * Redis 配置：会话失效控制、验证码 TTL、LLM 每日额度、缓存与分布式锁统一使用 StringRedisTemplate。
 * 用户私有敏感数据不进入业务缓存；官方凭证不写入 Redis。
 */
@Configuration
public class RedisConfig {

    @Bean
    public StringRedisTemplate stringRedisTemplate(RedisConnectionFactory connectionFactory) {
        return new StringRedisTemplate(connectionFactory);
    }
}
