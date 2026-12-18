<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import PagePlaceholder from '@/components/PagePlaceholder.vue'
</script>

<template>
  <div>
    <PageHeader title="审计日志" description="记录管理平台关键写操作及修改前后内容（不含密码等敏感信息）。只读查询，支持按操作类型与关键词筛选，不提供导出/删除。" />
    <PagePlaceholder module="审计日志查询与筛选" requirement="REQ-AUDIT-01~03" />
  </div>
</template>
