import api from './axios'

export const receivingApi = {
  listPending: (params) =>
    api.get('/api/receiving', { params }),

  get: (id) =>
    api.get(`/api/receiving/${id}`),

  confirm: (id, items) =>
    api.post(`/api/receiving/${id}/confirm`, { items }),
}
