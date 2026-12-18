<script setup lang="ts">
/**
 * 页面内容区块容器（白色卡片样式）。
 * 用于统一各管理页面的内容区块布局。
 */
defineProps<{
  title?: string
}>()
</script>

<template>
  <section class="page-section">
    <div v-if="title || $slots.header" class="page-section-header">
      <slot name="header">
        <h3 v-if="title" class="page-section-title">{{ title }}</h3>
      </slot>
    </div>
    <div class="page-section-body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.page-section {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 12px;
  overflow: hidden;
}

.page-section-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}

.page-section-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
}

.page-section-body {
  padding: 20px;
}
</style>
