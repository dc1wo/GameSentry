<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import PagePlaceholder from '@/components/PagePlaceholder.vue'
</script>

<template>
  <div>
    <PageHeader title="游戏信息与规则" description="维护游戏信息、角色字段模板、具体角色档案（公共角色资料库）、卡池类型与概率/保底规则参数。平台内置两款游戏模板，由管理员在后台维护具体数据。" />
    <PagePlaceholder module="游戏信息 / 角色字段模板 / 公共角色资料库 / 卡池类型与规则 / 资源项" requirement="REQ-DATA-02、REQ-DATA-05、REQ-CHAR-05、REQ-AK-04、REQ-EF-07" />
  </div>
</template>
