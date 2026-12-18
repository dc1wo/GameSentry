<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { useAdminSessionStore } from '@/stores/session'

/**
 * 管理平台登录页：账号密码登录。
 * 表单校验 + 加载态 + 错误提示 + 登录成功后跳转来源页或概览。
 */
const router = useRouter()
const route = useRoute()
const session = useAdminSessionStore()
const loading = ref(false)
const formRef = ref<FormInstance>()

const form = reactive({
  username: '',
  password: '',
})

const rules: FormRules = {
  username: [{ required: true, message: '请输入后台账号', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为 6~20 位', trigger: 'blur' },
  ],
}

async function onSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    await session.login(form.username, form.password)
    ElMessage.success('登录成功')
    const redirect = route.query.redirect as string | undefined
    router.push(redirect || { name: 'dashboard' })
  } catch (err) {
    // 错误消息已由 API 统一拦截器提示（如：账号或密码错误 / 账号已停用）
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-brand">
      <div class="brand-inner">
        <div class="brand-logo">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
        <h1>GameSentry</h1>
        <p class="brand-sub">管理平台 · Management Console</p>
        <ul class="brand-points">
          <li>游戏信息与规则配置</li>
          <li>内容纠错与公告管理</li>
          <li>社区治理与用户运营</li>
        </ul>
      </div>
    </div>

    <div class="login-form-area">
      <el-card class="login-card" shadow="never">
        <template #header>
          <div class="card-header">
            <h2>登录管理平台</h2>
            <p>管理员与运维使用独立后台账号</p>
          </div>
        </template>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
          size="large"
          @submit.prevent="onSubmit"
        >
          <el-form-item label="后台账号" prop="username">
            <el-input
              v-model="form.username"
              placeholder="请输入后台账号"
              autocomplete="username"
              clearable
            />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请输入密码"
              autocomplete="current-password"
              show-password
              @keyup.enter="onSubmit"
            />
          </el-form-item>
          <el-button
            type="primary"
            :loading="loading"
            native-type="submit"
            style="width: 100%"
            size="large"
          >
            {{ loading ? '登录中...' : '登 录' }}
          </el-button>
        </el-form>

        <el-alert type="info" :closable="false" show-icon style="margin-top: 16px">
          <template #title>
            开发环境默认账号：<b>admin</b> / <b>admin123</b>
          </template>
        </el-alert>
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
}

/* 左侧品牌区 */
.login-brand {
  background:
    radial-gradient(700px 480px at 88% 8%, rgba(94, 234, 212, 0.18), transparent 62%),
    radial-gradient(600px 420px at 8% 100%, rgba(129, 140, 248, 0.2), transparent 60%),
    #0b1223;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px;
  color: #e2e8f0;
}

.brand-inner {
  max-width: 360px;
}

.brand-logo {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #5eead4, #818cf8);
  color: #042f2e;
  margin-bottom: 20px;
}

.login-brand h1 {
  margin: 0 0 4px;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.brand-sub {
  margin: 0 0 28px;
  font-size: 14px;
  color: #94a3b8;
}

.brand-points {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.brand-points li {
  padding: 10px 16px;
  border-radius: 10px;
  background: rgba(148, 163, 184, 0.1);
  border: 1px solid rgba(148, 163, 184, 0.12);
  font-size: 13.5px;
  font-weight: 500;
}

/* 右侧表单区 */
.login-form-area {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: var(--bg);
}

.login-card {
  width: 400px;
  border-radius: 16px;
}

.card-header h2 {
  margin: 0 0 4px;
  font-size: 20px;
  font-weight: 700;
  color: var(--text);
}

.card-header p {
  margin: 0;
  font-size: 13px;
  color: var(--muted);
}

/* 响应式 */
@media (max-width: 860px) {
  .login-page {
    grid-template-columns: 1fr;
  }

  .login-brand {
    display: none;
  }

  .login-form-area {
    min-height: 100vh;
  }
}
</style>
