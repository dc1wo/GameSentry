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
    title: "公告管理",
    description: "发布、编辑、下线、删除、置顶全站或单游戏公告并设置有效期。仅运维可操作；全部操作记入审计日志，公告发布进入消息中心。",
}));
const __VLS_1 = __VLS_0({
    title: "公告管理",
    description: "发布、编辑、下线、删除、置顶全站或单游戏公告并设置有效期。仅运维可操作；全部操作记入审计日志，公告发布进入消息中心。",
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
/** @type {[typeof PagePlaceholder, ]} */ ;
// @ts-ignore
const __VLS_3 = __VLS_asFunctionalComponent(PagePlaceholder, new PagePlaceholder({
    module: "公告列表 / 发布 / 编辑 / 置顶 / 下线 / 删除",
    requirement: "REQ-ANN-01",
}));
const __VLS_4 = __VLS_3({
    module: "公告列表 / 发布 / 编辑 / 置顶 / 下线 / 删除",
    requirement: "REQ-ANN-01",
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
