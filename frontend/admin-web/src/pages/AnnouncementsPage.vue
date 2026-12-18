<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import PagePlaceholder from '@/components/PagePlaceholder.vue'
</script>

<template>
  <div>
    <PageHeader title="公告管理" description="发布、编辑、下线、删除、置顶全站或单游戏公告并设置有效期。仅运维可操作；全部操作记入审计日志，公告发布进入消息中心。" />
    <PagePlaceholder module="公告列表 / 发布 / 编辑 / 置顶 / 下线 / 删除" requirement="REQ-ANN-01" />
  </div>
</template>
