import { movieService } from "../services/movie.service.js";

export const movieHandler = {
  async getAll() {
    return movieService.getAll();
  },

  async getById(req, reply) {
    try {
      return await movieService.getById(req.params.id);
    } catch (err) {
      return reply.status(err.status || 500).send({ error: err.message });
    }
  },

  async create(req, reply) {
    try {
      return await movieService.create(req.body || {});
    } catch (err) {
      return reply.status(err.status || 500).send({ error: err.message });
    }
  },
};
