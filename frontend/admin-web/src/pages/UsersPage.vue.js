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
    title: "用户处罚",
    description: "对违规用户执行禁言/封禁（1/7/30 天预设档位与自定义到期时间）。支持提前解除、到期自动恢复；封禁立即阻断已登录会话。",
}));
const __VLS_1 = __VLS_0({
    title: "用户处罚",
    description: "对违规用户执行禁言/封禁（1/7/30 天预设档位与自定义到期时间）。支持提前解除、到期自动恢复；封禁立即阻断已登录会话。",
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
/** @type {[typeof PagePlaceholder, ]} */ ;
// @ts-ignore
const __VLS_3 = __VLS_asFunctionalComponent(PagePlaceholder, new PagePlaceholder({
    module: "用户查询 / 处罚记录 / 执行禁言/封禁 / 提前解除",
    requirement: "REQ-USER-01、REQ-USER-02",
}));
const __VLS_4 = __VLS_3({
    module: "用户查询 / 处罚记录 / 执行禁言/封禁 / 提前解除",
    requirement: "REQ-USER-01、REQ-USER-02",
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
