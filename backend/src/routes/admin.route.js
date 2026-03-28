import { adminHandler } from "../handlers/admin.handler.js";
import { movieHandler } from "../handlers/movie.handler.js";
import { adminOnly } from "../middleware/auth.middleware.js";

export default async function adminRoutes(app) {
  app.get(
    "/bookings",
    {
      preHandler: adminOnly,
      schema: {
        tags: ["Admin"],
        summary: "Get all bookings (filter: userId, movieId, date)",
        security: [{ bearerAuth: [] }],
      },
    },
    adminHandler.getBookings,
  );

  app.get(
    "/logs",
    {
      preHandler: adminOnly,
      schema: {
        tags: ["Admin"],
        summary: "Get audit logs",
        security: [{ bearerAuth: [] }],
      },
    },
    adminHandler.getLogs,
  );

  app.post(
    "/movies",
    {
      preHandler: adminOnly,
      schema: {
        tags: ["Admin"],
        summary: "Create movie with showtimes",
        security: [{ bearerAuth: [] }],
        body: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            posterUrl: { type: "string" },
            showtimes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  startTime: { type: "string" },
                  endTime: { type: "string" },
                  rows: { type: "number" },
                  seatsPerRow: { type: "number" },
                },
              },
            },
          },
          required: ["title"],
        },
      },
    },
    movieHandler.create,
  );
}
