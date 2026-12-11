import api from './axios'

export const expeditionApi = {
  list: (params) =>
    api.get('/api/routes', { params }),

  get: (id) =>
    api.get(`/api/routes/${id}`),

  create: (data) =>
    api.post('/api/routes', data),

  cancel: (id) =>
    api.patch(`/api/routes/${id}/cancel`),

  manifest: (id) =>
    api.get(`/api/routes/${id}/manifest`),

  export: (id) =>
    api.get(`/api/routes/${id}/export`),

  deliver: (id) =>
    api.patch(`/api/routes/${id}/deliver`),
}
