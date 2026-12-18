package com.gamesentry.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * OpenAPI 3 接口文档配置：对应设计文档 07.API接口设计.md，开发期提供接口联调能力。
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI gamesentryOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("GameSentry API")
                        .description("GameSentry 平台 REST API（用户端 /api/v1/user、管理端 /api/v1/admin）")
                        .version("0.1.0"));
    }
}
