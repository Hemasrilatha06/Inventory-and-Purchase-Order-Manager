import { api } from './api';

const BASE = '/suppliers';
export const supplierService = {
  getAll: () => api.get(BASE),
  getById: (id) => api.get(`${BASE}/${id}`),
  create: (data) => api.post(BASE, data),
  update: (id, data) => api.put(`${BASE}/${id}`, data),
  archive: (id) => api.patch(`${BASE}/${id}/archive`),
};
