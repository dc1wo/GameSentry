<script setup lang="ts">
// 注册页面（占位，待按 REQ-ACC-01 邮箱验证码注册开发）
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <h2>注册 GameSentry</h2>
      <p style="text-align: center; color: var(--gs-text-secondary)">注册功能开发中，敬请期待。</p>
      <div class="auth-links">
        <router-link to="/login">已有账号？去登录</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
.auth-card {
  width: 380px;
  padding: 32px;
  background: var(--gs-card);
  border: 1px solid var(--gs-border);
  border-radius: 12px;
}
.auth-links {
  margin-top: 16px;
  text-align: center;
}
.auth-links a {
  color: var(--gs-primary);
  text-decoration: none;
}
</style>
