<script setup lang="ts">
import { computed, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminSessionStore } from '@/stores/session'

/**
 * 管理平台整体布局框架：
 * 深色侧边栏（品牌 + 分组菜单 + 账号信息）+ 浅色主区（顶栏面包屑 + 内容区）。
 * 仅做布局骨架，具体页面业务在各页面组件中实现。
 */

interface MenuItem {
  key: string
  label: string
  icon: string
  group: string
  roles: string[]
}

const route = useRoute()
const router = useRouter()
const session = useAdminSessionStore()
const role = computed(() => session.admin?.role ?? '')

/** 菜单配置：按角色可见性过滤，与需求文档 4.2.1 管理平台菜单范围一致 */
const menus: MenuItem[] = [
  // 工作台
  { key: 'dashboard', label: '概览', icon: 'grid', group: '工作台', roles: ['super_admin', 'admin', 'operator'] },
  // 管理员 / 超级管理员
  { key: 'accounts', label: '后台账号管理', icon: 'users', group: '平台管理', roles: ['super_admin', 'admin'] },
  { key: 'games', label: '游戏信息与规则', icon: 'game', group: '平台管理', roles: ['super_admin', 'admin'] },
  { key: 'platform-config', label: '平台配置', icon: 'sliders', group: '平台管理', roles: ['super_admin', 'admin'] },
  { key: 'sensitive-words', label: '敏感词库', icon: 'shield', group: '平台管理', roles: ['super_admin', 'admin'] },
  { key: 'audit', label: '审计日志', icon: 'history', group: '平台管理', roles: ['super_admin', 'admin'] },
  // 运维
  { key: 'corrections', label: '信息纠错', icon: 'edit', group: '内容运营', roles: ['operator'] },
  { key: 'announcements', label: '公告管理', icon: 'megaphone', group: '内容运营', roles: ['operator'] },
  { key: 'comments', label: '评论与举报', icon: 'chat', group: '社区治理', roles: ['operator'] },
  { key: 'users', label: '用户处罚', icon: 'ban', group: '社区治理', roles: ['operator'] },
  { key: 'feedback', label: 'Bug 反馈处理', icon: 'bug', group: '社区治理', roles: ['operator'] },
]

const visibleMenus = computed(() => menus.filter((m) => m.roles.includes(role.value)))

const groupedMenus = computed(() => {
  const groups: Record<string, MenuItem[]> = {}
  for (const item of visibleMenus.value) {
    if (!groups[item.group]) groups[item.group] = []
    groups[item.group].push(item)
  }
  return groups
})

const groupTitles = computed(() => Object.keys(groupedMenus.value))

/** 当前页面标题（面包屑用） */
const currentTitle = computed(() => {
  const item = menus.find((m) => m.key === route.name)
  return item?.label ?? ''
})

function navigateTo(key: string) {
  router.push({ name: key })
}

async function handleLogout() {
  await session.logout()
  router.push({ name: 'login' })
}

/** 简易 SVG 图标（避免引入图标库依赖） */
function iconSvg(name: string) {
  const paths: Record<string, string> = {
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    game: 'M6 12h4M8 10v4M15 13h.01M18 11h.01M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z',
    sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    history: 'M3 3v5h5M3.05 13A9 9 0 1 0 6 5.3L3 8M12 7v5l4 2',
    edit: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z',
    megaphone: 'M3 11l18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6',
    chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    ban: 'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zM4.93 4.93l14.14 14.14',
    bug: 'M8 2l1.88 1.88M14.12 3.88L16 2M9 7.13v-1a3.003 3.003 0 1 1 6 0v1M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6zM12 20v-9M6.53 9C4.6 8.8 3 7.1 3 5M6 13H2M3 21c0-2.1 1.7-3.9 3.8-4M20.97 5c0 2.1-1.6 3.8-3.5 4M22 13h-4M17.2 17c2.1.1 3.8 1.9 3.8 4',
  }
  const d = paths[name] ?? paths.grid
  return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', width: 17, height: 17 }, [h('path', { d })])
}

const brandMarkSvg = h('svg', { viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none' }, [
  h('path', { d: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
])
</script>

<template>
  <div class="admin-shell">
    <!-- 侧边栏 -->
    <aside class="admin-sidebar">
      <div class="sidebar-brand">
        <span class="brand-mark" aria-hidden="true">
          <component :is="() => brandMarkSvg" />
        </span>
        <div class="brand-text">
          <strong>GameSentry</strong>
          <span>管理平台</span>
        </div>
      </div>

      <div class="sidebar-scroll">
        <div v-for="group in groupTitles" :key="group" class="sidebar-group">
          <div class="sidebar-section-title">{{ group }}</div>
          <nav class="sidebar-nav">
            <button
              v-for="item in groupedMenus[group]"
              :key="item.key"
              type="button"
              class="sidebar-link"
              :class="{ active: route.name === item.key }"
              @click="navigateTo(item.key)"
            >
              <component :is="() => iconSvg(item.icon)" />
              <span>{{ item.label }}</span>
            </button>
          </nav>
        </div>
      </div>

      <div class="sidebar-role-box">
        <div class="sidebar-op">
          <div class="sidebar-avatar">{{ (session.admin?.displayName || session.admin?.username || '?').slice(0, 1) }}</div>
          <div>
            <strong>{{ session.admin?.displayName || '未登录' }}</strong>
            <small>{{ session.admin?.username }}</small>
          </div>
        </div>
        <div class="sidebar-mini-links">
          <a class="sidebar-mini" href="/" target="_blank">↗ 返回用户端</a>
          <button type="button" class="sidebar-mini danger" @click="handleLogout">⇥ 退出登录</button>
        </div>
      </div>
    </aside>

    <!-- 主内容区 -->
    <div class="admin-main">
      <header class="admin-topbar">
        <div class="topbar-crumb">
          <span>管理平台</span>
          <span class="crumb-sep">/</span>
          <b>{{ currentTitle }}</b>
        </div>
        <div class="topbar-right">
          <slot name="topbar-actions" />
        </div>
      </header>

      <main class="admin-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin-shell {
  display: grid;
  grid-template-columns: 244px minmax(0, 1fr);
  min-height: 100vh;
}

/* ---------- 侧边栏 ---------- */
.admin-sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  overflow: hidden;
  padding: 20px 14px;
  background: var(--sidebar-bg);
  color: var(--sidebar-text);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 2px 8px 4px;
  flex-shrink: 0;
}

.brand-mark {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #5eead4, #818cf8);
  color: #042f2e;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.brand-text strong {
  font-size: 15px;
  color: #f8fafc;
}

.brand-text span {
  font-size: 11px;
  color: var(--sidebar-text);
}

.sidebar-scroll {
  flex: 1;
  overflow-y: auto;
  scrollbar-width: thin;
}

.sidebar-group {
  margin-bottom: 14px;
}

.sidebar-section-title {
  padding: 0 10px;
  margin-bottom: 6px;
  font-size: 10.5px;
  letter-spacing: 0.12em;
  font-weight: 700;
  color: rgba(148, 163, 184, 0.65);
  text-transform: uppercase;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.sidebar-link {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border: none;
  border-radius: 10px;
  background: transparent;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--sidebar-text);
  text-align: left;
  cursor: pointer;
  transition: all 0.15s;
  font-family: inherit;
}

.sidebar-link:hover {
  background: var(--sidebar-hover);
  color: #e2e8f0;
}

.sidebar-link.active {
  background: var(--sidebar-active);
  color: var(--sidebar-text-active);
}

.sidebar-link svg {
  flex: none;
}

/* ---------- 底部账号信息 ---------- */
.sidebar-role-box {
  flex-shrink: 0;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid rgba(148, 163, 184, 0.12);
  background: rgba(148, 163, 184, 0.08);
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.sidebar-op {
  display: flex;
  align-items: center;
  gap: 9px;
}

.sidebar-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex: none;
  background: linear-gradient(135deg, #5eead4, #818cf8);
  color: #042f2e;
  font-weight: 800;
  font-size: 12.5px;
}

.sidebar-op strong {
  display: block;
  font-size: 13px;
  color: #f1f5f9;
  line-height: 1.35;
}

.sidebar-op small {
  display: block;
  font-size: 11px;
  color: var(--sidebar-text);
}

.sidebar-mini-links {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sidebar-mini {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 4px;
  font-size: 12px;
  color: var(--sidebar-text);
  text-align: left;
  transition: color 0.15s;
  width: 100%;
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
  text-decoration: none;
}

.sidebar-mini:hover {
  color: #f1f5f9;
}

.sidebar-mini.danger:hover {
  color: #fda4af;
}

/* ---------- 主内容区 ---------- */
.admin-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.admin-topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  height: 64px;
  padding: 0 28px;
  background: var(--surface);
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.topbar-crumb {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  color: var(--muted);
}

.topbar-crumb b {
  color: var(--text);
  font-weight: 700;
}

.crumb-sep {
  color: var(--line);
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.admin-content {
  width: 100%;
  max-width: 1240px;
  padding: 26px 28px 52px;
}

/* ---------- 响应式 ---------- */
@media (max-width: 960px) {
  .admin-shell {
    grid-template-columns: 1fr;
  }

  .admin-sidebar {
    position: static;
    height: auto;
    padding: 12px 14px;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .sidebar-scroll {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    overflow: visible;
  }

  .sidebar-group {
    margin-bottom: 0;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .sidebar-section-title {
    display: none;
  }

  .sidebar-nav {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 4px;
  }

  .sidebar-link {
    width: auto;
    padding: 7px 10px;
    font-size: 12.5px;
    gap: 6px;
  }

  .sidebar-link svg {
    width: 15px;
    height: 15px;
  }

  .sidebar-role-box {
    flex-direction: row;
    align-items: center;
  }

  .sidebar-mini-links {
    flex-direction: row;
    gap: 8px;
  }

  .admin-topbar {
    padding: 0 16px;
    height: 56px;
  }

  .admin-content {
    padding: 18px 16px 40px;
  }
}
</style>
