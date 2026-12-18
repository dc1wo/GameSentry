<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import PagePlaceholder from '@/components/PagePlaceholder.vue'
</script>

<template>
  <div>
    <PageHeader title="评论与举报" description="删除违规评论、处理或忽略用户举报。删除顶层评论后整楼不再展示；仅评论被删除时通知举报人。" />
    <PagePlaceholder module="评论列表 / 删除评论 / 举报处理 / 忽略举报" requirement="REQ-CMT-05" />
  </div>
</template>
