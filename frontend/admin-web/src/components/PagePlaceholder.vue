<script setup lang="ts">
/**
 * 页面开发占位组件：用于尚未实现具体业务的管理页面。
 * 提示文案说明该页面对应的功能模块与需求来源。
 */
defineProps<{
  module: string
  requirement?: string
}>()
</script>

<template>
  <div class="page-placeholder">
    <div class="placeholder-icon">🚧</div>
    <h3>{{ module }}</h3>
    <p>该页面框架已搭建，具体业务功能开发中。</p>
    <p v-if="requirement" class="placeholder-req">需求来源：{{ requirement }}</p>
  </div>
</template>

<style scoped>
.page-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64px 24px;
  text-align: center;
  color: var(--muted);
  background: var(--surface);
  border: 1px dashed var(--line);
  border-radius: 12px;
}

.placeholder-icon {
  font-size: 40px;
  margin-bottom: 12px;
}

.page-placeholder h3 {
  margin: 0 0 8px;
  font-size: 17px;
  font-weight: 700;
  color: var(--text-soft);
}

.page-placeholder p {
  margin: 2px 0;
  font-size: 13px;
}

.placeholder-req {
  margin-top: 10px;
  padding: 4px 12px;
  background: var(--surface-2);
  border-radius: 999px;
  font-size: 12px;
}
</style>
