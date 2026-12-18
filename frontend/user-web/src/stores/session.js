import { defineStore } from 'pinia';
import { ref } from 'vue';
import { setAccessToken } from '@/api/client';
import { post, get } from '@/api/client';
/**
 * 用户会话状态：Access Token 内存保存（不持久化到 localStorage，符合凭证安全要求）。
 * 登录成功后写入内存并请求 /me 获取资料；登出时清除并使后端会话失效。
 */
export const useSessionStore = defineStore('session', () => {
    const user = ref(null);
    const token = ref(null);
    function applyToken(accessToken) {
        token.value = accessToken;
        setAccessToken(accessToken);
    }
    async function login(email, password) {
        const data = await post('/auth/login', { email, password });
        applyToken(data.accessToken);
        user.value = data.user;
    }
    async function fetchMe() {
        user.value = await get('/me');
    }
    async function logout() {
        try {
            await post('/auth/logout');
        }
        finally {
            applyToken(null);
            user.value = null;
        }
    }
    return { user, token, login, fetchMe, logout, applyToken };
});
