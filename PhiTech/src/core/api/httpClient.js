import axios from 'axios';
import { env } from '@/config/env';
import { useAuthStore } from '@/core/auth/authStore';

export const http = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 60000,
});

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  config.headers.Authorization = `Bearer ${token ?? ''}`;
  return config;
});

http.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body && typeof body === 'object' && 'resCode' in body) {
      if (body.resCode !== 200) {
        const error = new Error(body.resMessage || `Request failed (${body.resCode})`);
        error.status = body.resCode;
        return Promise.reject(error);
      }
      return { ...response, data: body.resData, message: body.resMessage };
    }
    return response;
  },
  (error) => {
    const status = error.response?.status;
    if (status === 401) useAuthStore.getState().logout();

    const data = error.response?.data;
    const message =
      data?.resMessage ||
      (typeof data === 'string' && data.length < 200 && data) ||
      data?.title ||
      (status === 401 && 'Session expired. Please sign in again.') ||
      (status === 500 && 'There is a technical issue on the server (500).') ||
      (status === 502 && 'The API server returned 502 Bad Gateway. Please try again in a moment.') ||
      (status === 504 && 'The API server took too long to respond (504).') ||
      (status ? `Request failed (${status})` : 'Cannot reach the server. Check your connection.');

    const wrapped = new Error(message);
    wrapped.status = status;
    return Promise.reject(wrapped);
  },
);
