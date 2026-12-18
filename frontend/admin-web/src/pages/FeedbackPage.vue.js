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
    title: "Bug 反馈处理",
    description: "查看用户提交的 Bug 反馈，标记处理状态（待处理/处理中/已解决）并回复用户。状态变更与回复进入用户消息中心，不记入审计日志。",
}));
const __VLS_1 = __VLS_0({
    title: "Bug 反馈处理",
    description: "查看用户提交的 Bug 反馈，标记处理状态（待处理/处理中/已解决）并回复用户。状态变更与回复进入用户消息中心，不记入审计日志。",
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
/** @type {[typeof PagePlaceholder, ]} */ ;
// @ts-ignore
const __VLS_3 = __VLS_asFunctionalComponent(PagePlaceholder, new PagePlaceholder({
    module: "反馈列表 / 详情 / 状态更新 / 追加回复 / 截图查看",
    requirement: "REQ-BUG-02、REQ-BUG-03",
}));
const __VLS_4 = __VLS_3({
    module: "反馈列表 / 详情 / 状态更新 / 追加回复 / 截图查看",
    requirement: "REQ-BUG-02、REQ-BUG-03",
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
