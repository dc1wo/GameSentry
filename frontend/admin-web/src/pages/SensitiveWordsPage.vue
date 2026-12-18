<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import PagePlaceholder from '@/components/PagePlaceholder.vue'
</script>

<template>
  <div>
    <PageHeader title="敏感词库" description="平台提供基础敏感词库，管理员可新增/移除敏感词。用户提交评论/回复命中敏感词时直接拦截不发布；变更记入审计日志。" />
    <PagePlaceholder module="敏感词列表 / 新增 / 移除" requirement="REQ-CMT-04" />
  </div>
</template>
