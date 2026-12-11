import api from './axios'

// ── Clientes ─────────────────────────────────────────────────────────────────
export const clientsApi = {
  list: (params) => api.get('/api/clients', { params }),
  get: (id)      => api.get(`/api/clients/${id}`),
  create: (data) => api.post('/api/clients', data),
  update: (id, data) => api.patch(`/api/clients/${id}`, data),
  delete: (id)   => api.delete(`/api/clients/${id}`),
}

// ── Transportadoras ───────────────────────────────────────────────────────────
export const carriersApi = {
  list: ()           => api.get('/api/carriers'),
  create: (data)     => api.post('/api/carriers', data),
  update: (id, data) => api.patch(`/api/carriers/${id}`, data),
  delete: (id)       => api.delete(`/api/carriers/${id}`),
}

// ── Motoristas ────────────────────────────────────────────────────────────────
export const driversApi = {
  list: ()           => api.get('/api/drivers'),
  create: (data)     => api.post('/api/drivers', data),
  update: (id, data) => api.patch(`/api/drivers/${id}`, data),
  delete: (id)       => api.delete(`/api/drivers/${id}`),
}

// ── Veículos ──────────────────────────────────────────────────────────────────
export const vehiclesApi = {
  list: ()           => api.get('/api/vehicles'),
  create: (data)     => api.post('/api/vehicles', data),
  update: (id, data) => api.patch(`/api/vehicles/${id}`, data),
  delete: (id)       => api.delete(`/api/vehicles/${id}`),
}

// ── Separadores ───────────────────────────────────────────────────────────────
export const separatorsApi = {
  list: ()           => api.get('/api/separators'),
  create: (data)     => api.post('/api/separators', data),
  update: (id, data) => api.patch(`/api/separators/${id}`, data),
  delete: (id)       => api.delete(`/api/separators/${id}`),
}

// ── Storage ───────────────────────────────────────────────────────────────────
export const storageApi = {
  presign: (folder, filename, contentType) =>
    api.post('/api/storage/presign', { folder, filename, content_type: contentType }),

  download: (fileKey) =>
    api.get(`/api/storage/download/${fileKey}`),
}
