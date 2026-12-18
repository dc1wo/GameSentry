import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'
import type { ApiResponse, PageResult } from '@shared/types/api'

/**
 * 用户端 API 统一请求封装：
 * - 请求头携带 Access Token（不放入 URL）；
 * - 统一解包 ApiResponse，业务失败抛出错误；
 * - 401 时跳转登录（令牌刷新逻辑由会话层补充）。
 */
const client: AxiosInstance = axios.create({
  baseURL: '/api/v1/user',
  timeout: 15000,
})

let accessToken: string | null = null

export function setAccessToken(token: string | null) {
  accessToken = token
}

client.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

client.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const body = response.data
    if (body && body.code === 'OK') {
      return response
    }
    // 业务失败：提示并抛错
    const message = body?.message || '请求失败'
    ElMessage.error(message)
    return Promise.reject(new Error(message))
  },
  (error) => {
    const status = error.response?.status
    const body = error.response?.data as ApiResponse | undefined
    if (status === 401) {
      setAccessToken(null)
      // 引导重新登录（路由守卫配合）
      window.location.href = '/login'
    }
    const message = body?.message || '网络异常，请稍后重试'
    if (status !== 401) {
      ElMessage.error(message)
    }
    return Promise.reject(new Error(message))
  },
)

/** 通用请求方法：返回业务数据 data 字段 */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await client.request<ApiResponse<T>>(config)
  return response.data.data
}

/** GET 列表（统一分页结构） */
export function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  return request<T>({ method: 'GET', url, params })
}

/** GET 分页列表 */
export function getPage<T>(url: string, params?: Record<string, unknown>): Promise<PageResult<T>> {
  return request<PageResult<T>>({ method: 'GET', url, params })
}

export function post<T>(url: string, data?: unknown): Promise<T> {
  return request<T>({ method: 'POST', url, data })
}

export function put<T>(url: string, data?: unknown): Promise<T> {
  return request<T>({ method: 'PUT', url, data })
}

export function patch<T>(url: string, data?: unknown): Promise<T> {
  return request<T>({ method: 'PATCH', url, data })
}

export function del<T>(url: string): Promise<T> {
  return request<T>({ method: 'DELETE', url })
}

export default client
