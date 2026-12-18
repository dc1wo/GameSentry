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
    title: "评论与举报",
    description: "删除违规评论、处理或忽略用户举报。删除顶层评论后整楼不再展示；仅评论被删除时通知举报人。",
}));
const __VLS_1 = __VLS_0({
    title: "评论与举报",
    description: "删除违规评论、处理或忽略用户举报。删除顶层评论后整楼不再展示；仅评论被删除时通知举报人。",
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
/** @type {[typeof PagePlaceholder, ]} */ ;
// @ts-ignore
const __VLS_3 = __VLS_asFunctionalComponent(PagePlaceholder, new PagePlaceholder({
    module: "评论列表 / 删除评论 / 举报处理 / 忽略举报",
    requirement: "REQ-CMT-05",
}));
const __VLS_4 = __VLS_3({
    module: "评论列表 / 删除评论 / 举报处理 / 忽略举报",
    requirement: "REQ-CMT-05",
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
