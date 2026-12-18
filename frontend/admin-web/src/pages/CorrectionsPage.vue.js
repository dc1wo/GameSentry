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
    title: "信息纠错",
    description: "自动采集的资讯、活动/卡池信息如有不实，可在此进行人工更正或取消事件。纠错仅当次有效，后续采集仍可覆盖；取消事件自动取消相关用户提醒。",
}));
const __VLS_1 = __VLS_0({
    title: "信息纠错",
    description: "自动采集的资讯、活动/卡池信息如有不实，可在此进行人工更正或取消事件。纠错仅当次有效，后续采集仍可覆盖；取消事件自动取消相关用户提醒。",
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
/** @type {[typeof PagePlaceholder, ]} */ ;
// @ts-ignore
const __VLS_3 = __VLS_asFunctionalComponent(PagePlaceholder, new PagePlaceholder({
    module: "资讯纠错 / 活动与卡池纠错 / 取消事件 / 采集失败状态",
    requirement: "REQ-DATA-03、REQ-DATA-04",
}));
const __VLS_4 = __VLS_3({
    module: "资讯纠错 / 活动与卡池纠错 / 取消事件 / 采集失败状态",
    requirement: "REQ-DATA-03、REQ-DATA-04",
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
