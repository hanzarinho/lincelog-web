import api from './axios'

export const billingApi = {
  list: (params) =>
    api.get('/api/billing', { params }),

  startSeparation: (orderId) =>
    api.post(`/api/billing/${orderId}/start-separation`),

  completeSeparation: (orderId, data) =>
    api.post(`/api/billing/${orderId}/complete-separation`, data),

  flagShortage: (orderId, notes) =>
    api.post(`/api/billing/${orderId}/flag-shortage`, { notes }),

  attachInvoice: (orderId, data) =>
    api.post(`/api/billing/${orderId}/invoice`, data),

  getInvoice: (orderId) =>
    api.get(`/api/billing/${orderId}/invoice`),

  presign: (fileType, filename) =>
    api.post('/api/billing/presign', { file_type: fileType, filename }),
}
