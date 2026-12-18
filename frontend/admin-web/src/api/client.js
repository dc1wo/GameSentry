import axios from 'axios';
import { ElMessage } from 'element-plus';
/**
 * 管理端 API 统一请求封装：与用户端隔离（独立 baseURL /api/v1/admin、独立令牌）。
 */
const client = axios.create({
    baseURL: '/api/v1/admin',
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
    const message = body?.message || '请求失败';
    ElMessage.error(message);
    return Promise.reject(new Error(message));
}, (error) => {
    const status = error.response?.status;
    const body = error.response?.data;
    const config = error.config;
    // auth/refresh 与 auth/login 的 401 不做跳转（由调用方处理），其余 401 跳转登录页
    const isAuthEndpoint = config?.url?.includes('/auth/login') || config?.url?.includes('/auth/refresh');
    if (status === 401 && !isAuthEndpoint) {
        setAccessToken(null);
        window.location.href = '/login';
    }
    const message = body?.message || '网络异常，请稍后重试';
    if (status !== 401 || isAuthEndpoint) {
        ElMessage.error(message);
    }
    return Promise.reject(new Error(message));
});
export async function request(config) {
    const response = await client.request(config);
    return response.data.data;
}
export function get(url, params) {
    return request({ method: 'GET', url, params });
}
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
