import PageHeader from '@/components/PageHeader.vue';
import PagePlaceholder from '@/components/PagePlaceholder.vue';
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
/** @type {[typeof PageHeader, ]} */ ;
// @ts-ignore
const __VLS_0 = __VLS_asFunctionalComponent(PageHeader, new PageHeader({
    title: "后台账号管理",
    description: "管理员与运维使用独立后台账号，与普通用户账号体系隔离。超级管理员可创建/停用管理员与运维账号并分配角色；管理员可管理运维账号。",
}));
const __VLS_1 = __VLS_0({
    title: "后台账号管理",
    description: "管理员与运维使用独立后台账号，与普通用户账号体系隔离。超级管理员可创建/停用管理员与运维账号并分配角色；管理员可管理运维账号。",
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
/** @type {[typeof PagePlaceholder, ]} */ ;
// @ts-ignore
const __VLS_3 = __VLS_asFunctionalComponent(PagePlaceholder, new PagePlaceholder({
    module: "后台账号列表 / 创建 / 启停 / 角色调整 / 重置密码",
    requirement: "REQ-BACC-01、REQ-BACC-02",
}));
const __VLS_4 = __VLS_3({
    module: "后台账号列表 / 创建 / 启停 / 角色调整 / 重置密码",
    requirement: "REQ-BACC-01、REQ-BACC-02",
}, ...__VLS_functionalComponentArgsRest(__VLS_3));
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            PageHeader: PageHeader,
            PagePlaceholder: PagePlaceholder,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
