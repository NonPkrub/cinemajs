import { authHandler } from "../handlers/auth.handler.js";
import { authenticate } from "../middleware/auth.middleware.js";

export default async function authRoutes(app) {
  app.post(
    "/login",
    {
      preHandler: [],
      schema: {
        tags: ["Auth"],
        summary: "Login or register (mock)",
        body: {
          type: "object",
          properties: {
            email: { type: "string" },
            name: { type: "string" },
            role: { type: "string", enum: ["USER", "ADMIN"] },
          },
          required: ["email"],
        },
      },
    },
    authHandler.login,
  );

  app.get(
    "/me",
    {
      preHandler: authenticate,
      schema: {
        tags: ["Auth"],
        summary: "Get current user",
        security: [{ bearerAuth: [] }],
      },
    },
    authHandler.me,
  );
}
