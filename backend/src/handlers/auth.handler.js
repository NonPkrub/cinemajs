import { authService } from "../services/auth.service.js";

export const authHandler = {
  async login(req, reply) {
    const { email, name, role } = req.body || {};
    try {
      const user = await authService.loginOrRegister(email, name, role);
      const token = req.server.jwt.sign({
        id: user.id,
        email: user.email,
        role: user.role,
      });
      return { token, user };
    } catch (err) {
      return reply.status(err.status || 500).send({ error: err.message });
    }
  },

  async me(req) {
    return authService.getMe(req.user.id);
  },
};
