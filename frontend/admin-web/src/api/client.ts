import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'
import type { ApiResponse, PageResult } from '@shared/types/api'

/**
 * 管理端 API 统一请求封装：与用户端隔离（独立 baseURL /api/v1/admin、独立令牌）。
 */
const client: AxiosInstance = axios.create({
  baseURL: '/api/v1/admin',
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
    const message = body?.message || '请求失败'
    ElMessage.error(message)
    return Promise.reject(new Error(message))
  },
  (error) => {
    const status = error.response?.status
    const body = error.response?.data as ApiResponse | undefined
    const config = error.config as { url?: string } | undefined
    // auth/refresh 与 auth/login 的 401 不做跳转（由调用方处理），其余 401 跳转登录页
    const isAuthEndpoint = config?.url?.includes('/auth/login') || config?.url?.includes('/auth/refresh')
    if (status === 401 && !isAuthEndpoint) {
      setAccessToken(null)
      window.location.href = '/login'
    }
    const message = body?.message || '网络异常，请稍后重试'
    if (status !== 401 || isAuthEndpoint) {
      ElMessage.error(message)
    }
    return Promise.reject(new Error(message))
  },
)

export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await client.request<ApiResponse<T>>(config)
  return response.data.data
}

export function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  return request<T>({ method: 'GET', url, params })
}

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
