<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import PagePlaceholder from '@/components/PagePlaceholder.vue'
</script>

<template>
  <div>
    <PageHeader title="信息纠错" description="自动采集的资讯、活动/卡池信息如有不实，可在此进行人工更正或取消事件。纠错仅当次有效，后续采集仍可覆盖；取消事件自动取消相关用户提醒。" />
    <PagePlaceholder module="资讯纠错 / 活动与卡池纠错 / 取消事件 / 采集失败状态" requirement="REQ-DATA-03、REQ-DATA-04" />
  </div>
</template>
