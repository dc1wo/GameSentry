<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import PagePlaceholder from '@/components/PagePlaceholder.vue'
</script>

<template>
  <div>
    <PageHeader title="用户处罚" description="对违规用户执行禁言/封禁（1/7/30 天预设档位与自定义到期时间）。支持提前解除、到期自动恢复；封禁立即阻断已登录会话。" />
    <PagePlaceholder module="用户查询 / 处罚记录 / 执行禁言/封禁 / 提前解除" requirement="REQ-USER-01、REQ-USER-02" />
  </div>
</template>
