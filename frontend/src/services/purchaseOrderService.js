import { api } from './api';

const BASE = '/purchase-orders';
export const purchaseOrderService = {
  getAll: () => api.get(BASE),
  getById: (id) => api.get(`${BASE}/${id}`),
  create: (data) => api.post(BASE, data),
  submit: (id) => api.patch(`${BASE}/${id}/submit`),
  receive: (id, receivedQuantities) => api.post(`${BASE}/${id}/receive`, { receivedQuantities }),
  getStockMovements: (productId) => api.get(`${BASE}/stock-movements/${productId}`),
};
