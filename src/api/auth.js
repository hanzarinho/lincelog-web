import api from './axios'

export const authApi = {
  login: (email, password) =>
    api.post('/api/auth/login', { email, password }),

  refresh: () =>
    api.post('/api/auth/refresh'),

  me: () =>
    api.get('/api/auth/me'),

  listUsers: () =>
    api.get('/api/auth/users'),

  createUser: (data) =>
    api.post('/api/auth/users', data),

  updateUser: (id, data) =>
    api.patch(`/api/auth/users/${id}`, data),
}
