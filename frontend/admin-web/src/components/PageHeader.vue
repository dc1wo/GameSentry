<script setup lang="ts">
/**
 * 页面头部组件（标题 + 描述 + 右侧操作区）。
 * 用于各管理页面的统一头部布局。
 */
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div class="page-header">
    <div class="page-header-main">
      <h1>{{ title }}</h1>
      <p v-if="description">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="page-header-actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.page-header-main h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1.35;
  color: var(--text);
}

.page-header-main p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--muted);
  max-width: 720px;
  line-height: 1.7;
}

.page-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

@media (max-width: 960px) {
  .page-header-main h1 {
    font-size: 20px;
  }
}
</style>
