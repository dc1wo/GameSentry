import { createRouter, createWebHistory } from 'vue-router';
import { useSessionStore } from '@/stores/session';
/**
 * 用户端路由：公开页面（资讯、日历、公告、公共角色库、登录/注册）与登录后页面。
 * 路由守卫仅做前端导航提示；真正的身份认证与接口权限由后端校验。
 */
const routes = [
    {
        path: '/',
        component: () => import('@/layouts/MainLayout.vue'),
        children: [
            { path: '', name: 'news', component: () => import('@/pages/NewsListPage.vue') },
            { path: 'news/:id', name: 'news-detail', component: () => import('@/pages/NewsDetailPage.vue') },
            { path: 'calendar', name: 'calendar', component: () => import('@/pages/CalendarPage.vue') },
            { path: 'characters', name: 'public-characters', component: () => import('@/pages/PublicCharactersPage.vue') },
            { path: 'announcements', name: 'announcements', component: () => import('@/pages/AnnouncementsPage.vue') },
            { path: 'gacha', name: 'gacha-plan', component: () => import('@/pages/GachaPlanPage.vue'), meta: { auth: true } },
            { path: 'history', name: 'gacha-history', component: () => import('@/pages/GachaHistoryPage.vue'), meta: { auth: true } },
            { path: 'gallery', name: 'my-gallery', component: () => import('@/pages/MyGalleryPage.vue'), meta: { auth: true } },
            { path: 'messages', name: 'messages', component: () => import('@/pages/MessagesPage.vue'), meta: { auth: true } },
            { path: 'feedback', name: 'feedback', component: () => import('@/pages/FeedbackPage.vue'), meta: { auth: true } },
        ],
    },
    { path: '/login', name: 'login', component: () => import('@/pages/LoginPage.vue') },
    { path: '/register', name: 'register', component: () => import('@/pages/RegisterPage.vue') },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/pages/NotFoundPage.vue') },
];
const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior: () => ({ top: 0 }),
});
router.beforeEach(async (to) => {
    const session = useSessionStore();
    if (to.meta.auth && !session.token) {
        return { name: 'login', query: { redirect: to.fullPath } };
    }
    return true;
});
export default router;
