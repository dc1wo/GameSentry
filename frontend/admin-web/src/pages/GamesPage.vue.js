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
    title: "游戏信息与规则",
    description: "维护游戏信息、角色字段模板、具体角色档案（公共角色资料库）、卡池类型与概率/保底规则参数。平台内置两款游戏模板，由管理员在后台维护具体数据。",
}));
const __VLS_1 = __VLS_0({
    title: "游戏信息与规则",
    description: "维护游戏信息、角色字段模板、具体角色档案（公共角色资料库）、卡池类型与概率/保底规则参数。平台内置两款游戏模板，由管理员在后台维护具体数据。",
}, ...__VLS_functionalComponentArgsRest(__VLS_0));
/** @type {[typeof PagePlaceholder, ]} */ ;
// @ts-ignore
const __VLS_3 = __VLS_asFunctionalComponent(PagePlaceholder, new PagePlaceholder({
    module: "游戏信息 / 角色字段模板 / 公共角色资料库 / 卡池类型与规则 / 资源项",
    requirement: "REQ-DATA-02、REQ-DATA-05、REQ-CHAR-05、REQ-AK-04、REQ-EF-07",
}));
const __VLS_4 = __VLS_3({
    module: "游戏信息 / 角色字段模板 / 公共角色资料库 / 卡池类型与规则 / 资源项",
    requirement: "REQ-DATA-02、REQ-DATA-05、REQ-CHAR-05、REQ-AK-04、REQ-EF-07",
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
