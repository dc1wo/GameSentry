<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import PagePlaceholder from '@/components/PagePlaceholder.vue'
</script>

<template>
  <div>
    <PageHeader title="平台配置" description="配置平台统一参数，如抽卡规划 LLM 每日解读次数上限（默认 3 次/用户/天）。修改后立即生效并记入审计日志。" />
    <PagePlaceholder module="平台配置项维护（LLM 每日次数等）" requirement="REQ-LLM-CFG-01" />
  </div>
</template>
