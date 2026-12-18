<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import PagePlaceholder from '@/components/PagePlaceholder.vue'
</script>

<template>
  <div>
    <PageHeader title="后台账号管理" description="管理员与运维使用独立后台账号，与普通用户账号体系隔离。超级管理员可创建/停用管理员与运维账号并分配角色；管理员可管理运维账号。" />
    <PagePlaceholder module="后台账号列表 / 创建 / 启停 / 角色调整 / 重置密码" requirement="REQ-BACC-01、REQ-BACC-02" />
  </div>
</template>
