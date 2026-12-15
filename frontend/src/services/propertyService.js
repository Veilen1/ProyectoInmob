import api from '../lib/api.js';

const cleanParams = (params = {}) => {
  const cleaned = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    cleaned[key] = value;
  }
  return cleaned;
};

export const propertyService = {
  async list(params = {}, config = {}) {
    const { data } = await api.get('/properties', {
      params: cleanParams(params),
      ...config,
    });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/properties/${id}`);
    return data;
  },

  async getMine() {
    const { data } = await api.get('/properties/mine');
    return data;
  },

  async create(payload) {
    const { data } = await api.post('/properties', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/properties/${id}`, payload);
    return data;
  },

  async remove(id) {
    await api.delete(`/properties/${id}`);
  },
};

export default propertyService;
