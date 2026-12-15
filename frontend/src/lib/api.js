import axios from 'axios';
import { TOKEN_KEY } from './constants.js';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // localStorage no disponible (SSR/privacidad): continuar sin token
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');
    if (status === 401 && !isAuthAttempt) {
      try {
        localStorage.removeItem(TOKEN_KEY);
      } catch {
        // ignorar
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('atelier:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
