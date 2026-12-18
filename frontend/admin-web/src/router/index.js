import { createRouter, createWebHistory } from 'vue-router';
import { useAdminSessionStore } from '@/stores/session';
/**
 * 管理端路由：按角色显示菜单（前端仅控制展示，真正权限校验在后端）。
 * 菜单范围见 docs/需求文档.md 4.2.1：管理员/超级管理员、运维分别对应不同页面。
 */
const routes = [
    {
        path: '/',
        component: () => import('@/layouts/AdminLayout.vue'),
        children: [
            { path: '', name: 'dashboard', component: () => import('@/pages/DashboardPage.vue') },
            { path: 'accounts', name: 'accounts', component: () => import('@/pages/AccountsPage.vue'), meta: { roles: ['super_admin', 'admin'] } },
            { path: 'games', name: 'games', component: () => import('@/pages/GamesPage.vue'), meta: { roles: ['super_admin', 'admin'] } },
            { path: 'platform-config', name: 'platform-config', component: () => import('@/pages/PlatformConfigPage.vue'), meta: { roles: ['super_admin', 'admin'] } },
            { path: 'sensitive-words', name: 'sensitive-words', component: () => import('@/pages/SensitiveWordsPage.vue'), meta: { roles: ['super_admin', 'admin'] } },
            { path: 'audit', name: 'audit', component: () => import('@/pages/AuditPage.vue'), meta: { roles: ['super_admin', 'admin'] } },
            { path: 'corrections', name: 'corrections', component: () => import('@/pages/CorrectionsPage.vue'), meta: { roles: ['operator'] } },
            { path: 'announcements', name: 'announcements', component: () => import('@/pages/AnnouncementsPage.vue'), meta: { roles: ['operator'] } },
            { path: 'comments', name: 'comments', component: () => import('@/pages/CommentsPage.vue'), meta: { roles: ['operator'] } },
            { path: 'users', name: 'users', component: () => import('@/pages/UsersPage.vue'), meta: { roles: ['operator'] } },
            { path: 'feedback', name: 'feedback', component: () => import('@/pages/FeedbackPage.vue'), meta: { roles: ['operator'] } },
        ],
    },
    { path: '/login', name: 'login', component: () => import('@/pages/LoginPage.vue') },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/pages/NotFoundPage.vue') },
];
const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior: () => ({ top: 0 }),
});
router.beforeEach(async (to) => {
    const session = useAdminSessionStore();
    // 首次进入应用时，尝试通过 Refresh Cookie 恢复会话（页面刷新场景）
    if (!session.initialized) {
        await session.tryRestoreSession();
    }
    // 登录页：已登录则直接进入概览
    if (to.name === 'login') {
        return session.token ? { name: 'dashboard' } : true;
    }
    // 未登录：引导到登录页并记录来源页
    if (!session.token) {
        return { name: 'login', query: to.fullPath !== '/' ? { redirect: to.fullPath } : undefined };
    }
    // 角色权限过滤（前端导航控制，真正校验在后端）
    const roles = to.meta.roles;
    if (roles && session.admin && !roles.includes(session.admin.role)) {
        return { name: 'dashboard' };
    }
    return true;
});
export default router;
