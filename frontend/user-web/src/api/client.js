import axios from 'axios';
import { ElMessage } from 'element-plus';
/**
 * 用户端 API 统一请求封装：
 * - 请求头携带 Access Token（不放入 URL）；
 * - 统一解包 ApiResponse，业务失败抛出错误；
 * - 401 时跳转登录（令牌刷新逻辑由会话层补充）。
 */
const client = axios.create({
    baseURL: '/api/v1/user',
    timeout: 15000,
});
let accessToken = null;
export function setAccessToken(token) {
    accessToken = token;
}
client.interceptors.request.use((config) => {
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
});
client.interceptors.response.use((response) => {
    const body = response.data;
    if (body && body.code === 'OK') {
        return response;
    }
    // 业务失败：提示并抛错
    const message = body?.message || '请求失败';
    ElMessage.error(message);
    return Promise.reject(new Error(message));
}, (error) => {
    const status = error.response?.status;
    const body = error.response?.data;
    if (status === 401) {
        setAccessToken(null);
        // 引导重新登录（路由守卫配合）
        window.location.href = '/login';
    }
    const message = body?.message || '网络异常，请稍后重试';
    if (status !== 401) {
        ElMessage.error(message);
    }
    return Promise.reject(new Error(message));
});
/** 通用请求方法：返回业务数据 data 字段 */
export async function request(config) {
    const response = await client.request(config);
    return response.data.data;
}
/** GET 列表（统一分页结构） */
export function get(url, params) {
    return request({ method: 'GET', url, params });
}
/** GET 分页列表 */
export function getPage(url, params) {
    return request({ method: 'GET', url, params });
}
export function post(url, data) {
    return request({ method: 'POST', url, data });
}
export function put(url, data) {
    return request({ method: 'PUT', url, data });
}
export function patch(url, data) {
    return request({ method: 'PATCH', url, data });
}
export function del(url) {
    return request({ method: 'DELETE', url });
}
export default client;
