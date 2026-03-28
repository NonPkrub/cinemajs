import api from './index.js'

export const adminApi = {
  getBookings: (params) => api.get('/admin/bookings', { params }),
  getLogs:     (params) => api.get('/admin/logs',     { params }),
  createMovie: (data)   => api.post('/admin/movies',  data),
}
