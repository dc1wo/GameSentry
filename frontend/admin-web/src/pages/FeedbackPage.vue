<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import PagePlaceholder from '@/components/PagePlaceholder.vue'
</script>

<template>
  <div>
    <PageHeader title="Bug 反馈处理" description="查看用户提交的 Bug 反馈，标记处理状态（待处理/处理中/已解决）并回复用户。状态变更与回复进入用户消息中心，不记入审计日志。" />
    <PagePlaceholder module="反馈列表 / 详情 / 状态更新 / 追加回复 / 截图查看" requirement="REQ-BUG-02、REQ-BUG-03" />
  </div>
</template>
