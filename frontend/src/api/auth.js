import api from './index.js'

export const authApi = {
  login: (email, name, role) => api.post('/auth/login', { email, name, role }),
  me:    ()                   => api.get('/auth/me'),
}
