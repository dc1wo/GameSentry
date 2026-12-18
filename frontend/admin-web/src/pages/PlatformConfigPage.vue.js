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
    title: "平台配置",
    description: "配置平台统一参数，如抽卡规划 LLM 每日解读次数上限（默认 3 次/用户/天）。修改后立即生效并记入审计日志。",
}));
const __VLS_1 = __VLS_0({
    title: "平台配置",
    description: "配置平台统一参数，如抽卡规划 LLM 每日解读次数上限（默认 3 次/用户/天）。修改后立即生效并记入审计日志。",
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
/** @type {[typeof PagePlaceholder, ]} */ ;
// @ts-ignore
const __VLS_3 = __VLS_asFunctionalComponent(PagePlaceholder, new PagePlaceholder({
    module: "平台配置项维护（LLM 每日次数等）",
    requirement: "REQ-LLM-CFG-01",
}));
const __VLS_4 = __VLS_3({
    module: "平台配置项维护（LLM 每日次数等）",
    requirement: "REQ-LLM-CFG-01",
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
