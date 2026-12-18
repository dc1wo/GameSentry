package com.gamesentry.security;

import com.gamesentry.common.ApiResponse;
import com.gamesentry.common.ErrorCode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * 双端安全过滤链：用户端 /api/v1/user/** 与管理端 /api/v1/admin/** 独立认证体系与令牌。
 * 认证失败返回统一 JSON 错误结构；会话失效控制（封禁/停用/改密等）由业务安全层结合 Redis 在校验中强制执行。
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private static final String[] USER_PUBLIC_GET_PATHS = {
            "/api/v1/user/games/**",
            "/api/v1/user/characters/**",
            "/api/v1/user/news-items/**",
            "/api/v1/user/events/**",
            "/api/v1/user/announcements/**",
            "/api/v1/user/comments/**"
    };

    private static final String[] USER_PUBLIC_POST_PATHS = {
            "/api/v1/user/auth/**"
    };

    private final JwtTokenService tokenService;
    private final CurrentUserContext currentUserContext;
    private final ObjectMapper objectMapper;

    public SecurityConfig(JwtTokenService tokenService, CurrentUserContext currentUserContext,
                          ObjectMapper objectMapper) {
        this.tokenService = tokenService;
        this.currentUserContext = currentUserContext;
        this.objectMapper = objectMapper;
    }

    @Bean
    public SecurityFilterChain userSecurityFilterChain(HttpSecurity http) throws Exception {
        http
                .securityMatcher("/api/v1/user/**")
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.GET, USER_PUBLIC_GET_PATHS).permitAll()
                        .requestMatchers(HttpMethod.POST, USER_PUBLIC_POST_PATHS).permitAll()
                        .anyRequest().authenticated())
                .exceptionHandling(handling -> handling
                        .authenticationEntryPoint(this::writeUnauthorized)
                        .accessDeniedHandler(this::writeForbidden))
                .addFilterBefore(new JwtAuthenticationFilter(tokenService, currentUserContext),
                        UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public SecurityFilterChain adminSecurityFilterChain(HttpSecurity http) throws Exception {
        http
                .securityMatcher("/api/v1/admin/**")
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.POST, "/api/v1/admin/auth/**").permitAll()
                        .anyRequest().authenticated())
                .exceptionHandling(handling -> handling
                        .authenticationEntryPoint(this::writeUnauthorized)
                        .accessDeniedHandler(this::writeForbidden))
                .addFilterBefore(new JwtAuthenticationFilter(tokenService, currentUserContext),
                        UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public SecurityFilterChain actuatorSecurityFilterChain(HttpSecurity http) throws Exception {
        http
                .securityMatcher("/actuator/**")
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        return http.build();
    }

    private void writeUnauthorized(jakarta.servlet.http.HttpServletRequest request,
                                   jakarta.servlet.http.HttpServletResponse response,
                                   org.springframework.security.core.AuthenticationException ex) throws IOException {
        writeJson(response, ErrorCode.UNAUTHENTICATED.getHttpStatus().value(),
                ApiResponse.error(ErrorCode.UNAUTHENTICATED.getCode(), "未认证或登录已失效"));
    }

    private void writeForbidden(jakarta.servlet.http.HttpServletRequest request,
                                jakarta.servlet.http.HttpServletResponse response,
                                org.springframework.security.access.AccessDeniedException ex) throws IOException {
        writeJson(response, ErrorCode.FORBIDDEN.getHttpStatus().value(),
                ApiResponse.error(ErrorCode.FORBIDDEN.getCode(), "没有权限执行该操作"));
    }

    private void writeJson(HttpServletResponse response, int status, ApiResponse<Void> body) throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        objectMapper.writeValue(response.getWriter(), body);
    }
}
