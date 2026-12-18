import { defineStore } from 'pinia'
import { ref } from 'vue'
import { setAccessToken } from '@/api/client'
import { post, get } from '@/api/client'

/** 后台账号资料（对应 admin_accounts 表 / AdminAccountItem DTO） */
export interface AdminProfile {
  id: number
  username: string
  displayName: string
  role: 'super_admin' | 'admin' | 'operator'
  status: 'active' | 'disabled'
  lastLoginAt: string | null
  createdAt: string
  updatedAt: string
}

/**
 * 管理端会话状态：与用户端令牌体系完全隔离。
 * Access Token 内存保存（不持久化 localStorage）；Refresh Token 通过 HttpOnly Cookie 维持会话。
 */
export const useAdminSessionStore = defineStore('admin-session', () => {
  const admin = ref<AdminProfile | null>(null)
  const token = ref<string | null>(null)
  /** 是否已完成会话初始化（避免路由守卫在恢复会话前误判） */
  const initialized = ref(false)

  function applyToken(accessToken: string | null) {
    token.value = accessToken
    setAccessToken(accessToken)
  }

  /** 账号密码登录 */
  async function login(username: string, password: string) {
    const data = await post<{ accessToken: string; tokenType: string; expiresIn: number; admin: AdminProfile }>(
      '/auth/login',
      { username, password },
    )
    applyToken(data.accessToken)
    admin.value = data.admin
    initialized.value = true
  }

  /** 获取当前账号资料（需已登录） */
  async function fetchMe() {
    admin.value = await get<AdminProfile>('/me')
  }

  /**
   * 尝试恢复会话：页面刷新后 Access Token 丢失，通过 Refresh Cookie 换取新令牌。
   * 返回是否恢复成功。
   */
  async function tryRestoreSession(): Promise<boolean> {
    try {
      const data = await post<{ accessToken: string; tokenType: string; expiresIn: number; admin: AdminProfile }>(
        '/auth/refresh',
      )
      applyToken(data.accessToken)
      admin.value = data.admin
      return true
    } catch {
      applyToken(null)
      admin.value = null
      return false
    } finally {
      initialized.value = true
    }
  }

  /** 退出登录 */
  async function logout() {
    try {
      await post('/auth/logout')
    } catch {
      // 忽略登出接口异常，确保本地状态清理
    } finally {
      applyToken(null)
      admin.value = null
    }
  }

  return { admin, token, initialized, login, fetchMe, tryRestoreSession, logout, applyToken }
})
