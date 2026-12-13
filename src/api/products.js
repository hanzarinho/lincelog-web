import api from './axios'

export const productsApi = {
  list: (params) =>
    api.get('/api/products', { params }),

  get: (id) =>
    api.get(`/api/products/${id}`),

  create: (data) =>
    api.post('/api/products', data),

  update: (id, data) =>
    api.patch(`/api/products/${id}`, data),

  deactivate: (id) =>
    api.delete(`/api/products/${id}`),

  movements: (id, params) =>
    api.get(`/api/products/${id}/movements`, { params }),

  adjustStock: (id, data) =>
    api.post(`/api/products/${id}/adjust-stock`, data),
}
