import api from '../lib/api.js';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },

  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return data.user;
  },

  async updateProfile(payload) {
    const { data } = await api.patch('/auth/me', payload);
    return data.user;
  },

  async logout() {
    const { data } = await api.post('/auth/logout');
    return data;
  },
};

export default authService;
