import api from './axios'

export const purchaseOrdersApi = {
  list: (params) =>
    api.get('/api/purchase-orders', { params }),

  get: (id) =>
    api.get(`/api/purchase-orders/${id}`),

  create: (data) =>
    api.post('/api/purchase-orders', data),

  update: (id, data) =>
    api.patch(`/api/purchase-orders/${id}`, data),

  delete: (id) =>
    api.delete(`/api/purchase-orders/${id}`),

  presign: (filename, contentType) =>
    api.post('/api/purchase-orders/presign', { filename, content_type: contentType }),

  attachFile: (id, fileKey) =>
    api.patch(`/api/purchase-orders/${id}/attach-file`, { file_key: fileKey }),
}
