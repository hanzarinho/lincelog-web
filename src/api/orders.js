import api from './axios'

export const ordersApi = {
  list: (params) =>
    api.get('/api/orders', { params }),

  dashboard: () =>
    api.get('/api/orders/dashboard'),

  get: (id) =>
    api.get(`/api/orders/${id}`),

  create: (data) =>
    api.post('/api/orders', data),

  import: (data) =>
    api.post('/api/orders/import', data),

  update: (id, data) =>
    api.patch(`/api/orders/${id}`, data),

  changeStatus: (id, status, extra = {}) =>
    api.patch(`/api/orders/${id}/status`, { status, ...extra }),

  cancel: (id) =>
    api.delete(`/api/orders/${id}`),
}
