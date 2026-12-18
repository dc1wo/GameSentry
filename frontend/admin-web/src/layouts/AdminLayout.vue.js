import { computed, h } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAdminSessionStore } from '@/stores/session';
const route = useRoute();
const router = useRouter();
const session = useAdminSessionStore();
const role = computed(() => session.admin?.role ?? '');
/** 菜单配置：按角色可见性过滤，与需求文档 4.2.1 管理平台菜单范围一致 */
const menus = [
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
];
const visibleMenus = computed(() => menus.filter((m) => m.roles.includes(role.value)));
const groupedMenus = computed(() => {
    const groups = {};
    for (const item of visibleMenus.value) {
        if (!groups[item.group])
            groups[item.group] = [];
        groups[item.group].push(item);
    }
    return groups;
});
const groupTitles = computed(() => Object.keys(groupedMenus.value));
/** 当前页面标题（面包屑用） */
const currentTitle = computed(() => {
    const item = menus.find((m) => m.key === route.name);
    return item?.label ?? '';
});
function navigateTo(key) {
    router.push({ name: key });
}
async function handleLogout() {
    await session.logout();
    router.push({ name: 'login' });
}
/** 简易 SVG 图标（避免引入图标库依赖） */
function iconSvg(name) {
    const paths = {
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
    };
    const d = paths[name] ?? paths.grid;
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', width: 17, height: 17 }, [h('path', { d })]);
}
const brandMarkSvg = h('svg', { viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none' }, [
    h('path', { d: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
]);
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['brand-text']} */ ;
/** @type {__VLS_StyleScopedClasses['brand-text']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-link']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-link']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-link']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-op']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-op']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-mini']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-mini']} */ ;
/** @type {__VLS_StyleScopedClasses['topbar-crumb']} */ ;
/** @type {__VLS_StyleScopedClasses['admin-shell']} */ ;
/** @type {__VLS_StyleScopedClasses['admin-sidebar']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-scroll']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-group']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-section-title']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-nav']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-link']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-link']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-role-box']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-mini-links']} */ ;
/** @type {__VLS_StyleScopedClasses['admin-topbar']} */ ;
/** @type {__VLS_StyleScopedClasses['admin-content']} */ ;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "admin-shell" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.aside, __VLS_intrinsicElements.aside)({
    ...{ class: "admin-sidebar" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "sidebar-brand" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
    ...{ class: "brand-mark" },
    'aria-hidden': "true",
});
const __VLS_0 = ((() => __VLS_ctx.brandMarkSvg));
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent(__VLS_0, new __VLS_0({}));
const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "brand-text" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "sidebar-scroll" },
});
for (const [group] of __VLS_getVForSourceType((__VLS_ctx.groupTitles))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        key: (group),
        ...{ class: "sidebar-group" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "sidebar-section-title" },
    });
    (group);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.nav, __VLS_intrinsicElements.nav)({
        ...{ class: "sidebar-nav" },
    });
    for (const [item] of __VLS_getVForSourceType((__VLS_ctx.groupedMenus[group]))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
            ...{ onClick: (...[$event]) => {
                    __VLS_ctx.navigateTo(item.key);
                } },
            key: (item.key),
            type: "button",
            ...{ class: "sidebar-link" },
            ...{ class: ({ active: __VLS_ctx.route.name === item.key }) },
        });
        const __VLS_4 = ((() => __VLS_ctx.iconSvg(item.icon)));
        // @ts-ignore
        const __VLS_5 = __VLS_asFunctionalComponent(__VLS_4, new __VLS_4({}));
        const __VLS_6 = __VLS_5({}, ...__VLS_functionalComponentArgsRest(__VLS_5));
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
        (item.label);
    }
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "sidebar-role-box" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "sidebar-op" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "sidebar-avatar" },
});
((__VLS_ctx.session.admin?.displayName || __VLS_ctx.session.admin?.username || '?').slice(0, 1));
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
(__VLS_ctx.session.admin?.displayName || '未登录');
__VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
(__VLS_ctx.session.admin?.username);
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "sidebar-mini-links" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.a, __VLS_intrinsicElements.a)({
    ...{ class: "sidebar-mini" },
    href: "/",
    target: "_blank",
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (__VLS_ctx.handleLogout) },
    type: "button",
    ...{ class: "sidebar-mini danger" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "admin-main" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.header, __VLS_intrinsicElements.header)({
    ...{ class: "admin-topbar" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "topbar-crumb" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
    ...{ class: "crumb-sep" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.b, __VLS_intrinsicElements.b)({});
(__VLS_ctx.currentTitle);
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "topbar-right" },
});
var __VLS_8 = {};
__VLS_asFunctionalElement(__VLS_intrinsicElements.main, __VLS_intrinsicElements.main)({
    ...{ class: "admin-content" },
});
var __VLS_10 = {};
/** @type {__VLS_StyleScopedClasses['admin-shell']} */ ;
/** @type {__VLS_StyleScopedClasses['admin-sidebar']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-brand']} */ ;
/** @type {__VLS_StyleScopedClasses['brand-mark']} */ ;
/** @type {__VLS_StyleScopedClasses['brand-text']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-scroll']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-group']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-section-title']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-nav']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-link']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-role-box']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-op']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-avatar']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-mini-links']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-mini']} */ ;
/** @type {__VLS_StyleScopedClasses['sidebar-mini']} */ ;
/** @type {__VLS_StyleScopedClasses['danger']} */ ;
/** @type {__VLS_StyleScopedClasses['admin-main']} */ ;
/** @type {__VLS_StyleScopedClasses['admin-topbar']} */ ;
/** @type {__VLS_StyleScopedClasses['topbar-crumb']} */ ;
/** @type {__VLS_StyleScopedClasses['crumb-sep']} */ ;
/** @type {__VLS_StyleScopedClasses['topbar-right']} */ ;
/** @type {__VLS_StyleScopedClasses['admin-content']} */ ;
// @ts-ignore
var __VLS_9 = __VLS_8, __VLS_11 = __VLS_10;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            route: route,
            session: session,
            groupedMenus: groupedMenus,
            groupTitles: groupTitles,
            currentTitle: currentTitle,
            navigateTo: navigateTo,
            handleLogout: handleLogout,
            iconSvg: iconSvg,
            brandMarkSvg: brandMarkSvg,
        };
    },
});
const __VLS_component = (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
export default {};
; /* PartiallyEnd: #4569/main.vue */
