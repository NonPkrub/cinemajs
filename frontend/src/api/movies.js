import api from './index.js'

export const movieApi = {
  getAll: () => api.get('/movies'),
  getById: (id) => api.get(`/movies/${id}/showtimes`),
}
