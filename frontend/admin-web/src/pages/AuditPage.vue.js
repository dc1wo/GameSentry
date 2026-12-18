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
    title: "审计日志",
    description: "记录管理平台关键写操作及修改前后内容（不含密码等敏感信息）。只读查询，支持按操作类型与关键词筛选，不提供导出/删除。",
}));
const __VLS_1 = __VLS_0({
    title: "审计日志",
    description: "记录管理平台关键写操作及修改前后内容（不含密码等敏感信息）。只读查询，支持按操作类型与关键词筛选，不提供导出/删除。",
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
/** @type {[typeof PagePlaceholder, ]} */ ;
// @ts-ignore
const __VLS_3 = __VLS_asFunctionalComponent(PagePlaceholder, new PagePlaceholder({
    module: "审计日志查询与筛选",
    requirement: "REQ-AUDIT-01~03",
}));
const __VLS_4 = __VLS_3({
    module: "审计日志查询与筛选",
    requirement: "REQ-AUDIT-01~03",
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
