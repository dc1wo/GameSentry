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
    title: "敏感词库",
    description: "平台提供基础敏感词库，管理员可新增/移除敏感词。用户提交评论/回复命中敏感词时直接拦截不发布；变更记入审计日志。",
}));
const __VLS_1 = __VLS_0({
    title: "敏感词库",
    description: "平台提供基础敏感词库，管理员可新增/移除敏感词。用户提交评论/回复命中敏感词时直接拦截不发布；变更记入审计日志。",
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
/** @type {[typeof PagePlaceholder, ]} */ ;
// @ts-ignore
const __VLS_3 = __VLS_asFunctionalComponent(PagePlaceholder, new PagePlaceholder({
    module: "敏感词列表 / 新增 / 移除",
    requirement: "REQ-CMT-04",
}));
const __VLS_4 = __VLS_3({
    module: "敏感词列表 / 新增 / 移除",
    requirement: "REQ-CMT-04",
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
