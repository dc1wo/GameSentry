<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useSessionStore } from '@/stores/session'

const router = useRouter()
const session = useSessionStore()
const isLoggedIn = computed(() => Boolean(session.token))

async function handleLogout() {
  await session.logout()
  router.push({ name: 'news' })
}
</script>

<template>
  <div class="layout">
    <header class="header">
      <router-link to="/" class="brand">GameSentry</router-link>
      <nav class="nav">
        <router-link :to="{ name: 'news' }">资讯</router-link>
        <router-link :to="{ name: 'calendar' }">日历</router-link>
        <router-link :to="{ name: 'public-characters' }">角色库</router-link>
        <router-link :to="{ name: 'gacha-plan' }">抽卡规划</router-link>
        <router-link :to="{ name: 'gacha-history' }">抽卡记录</router-link>
        <router-link :to="{ name: 'my-gallery' }">我的角色</router-link>
        <router-link :to="{ name: 'messages' }">消息</router-link>
        <router-link :to="{ name: 'feedback' }">反馈</router-link>
      </nav>
      <div class="auth">
        <template v-if="isLoggedIn">
          <span class="user-email">{{ session.user?.nickname || '已登录' }}</span>
          <el-button size="small" @click="handleLogout">退出</el-button>
        </template>
        <template v-else>
          <el-button size="small" type="primary" @click="router.push({ name: 'login' })">登录</el-button>
          <el-button size="small" @click="router.push({ name: 'register' })">注册</el-button>
        </template>
      </div>
    </header>
    <main class="main">
      <router-view />
    </main>
    <footer class="footer">GameSentry 游哨 · 多游戏信息与抽卡规划平台</footer>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 12px 24px;
  background: var(--gs-bg-soft);
  border-bottom: 1px solid var(--gs-border);
  position: sticky;
  top: 0;
  z-index: 10;
}

.brand {
  font-size: 18px;
  font-weight: 700;
  color: var(--gs-primary);
  text-decoration: none;
}

.nav {
  display: flex;
  gap: 16px;
  flex: 1;
}

.nav a {
  color: var(--gs-text-secondary);
  text-decoration: none;
  font-size: 14px;
}

.nav a.router-link-active {
  color: var(--gs-primary);
}

.auth {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-email {
  color: var(--gs-text-secondary);
  font-size: 13px;
}

.main {
  flex: 1;
  padding: 24px;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
}

.footer {
  padding: 16px;
  text-align: center;
  color: var(--gs-text-secondary);
  font-size: 12px;
  border-top: 1px solid var(--gs-border);
}
</style>
