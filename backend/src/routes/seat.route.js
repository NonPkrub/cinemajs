import { seatHandler } from "../handlers/seat.handler.js";
import { authenticate } from "../middleware/auth.middleware.js";

export default async function seatRoutes(app) {
  app.get(
    "/showtimes/:showtimeId/seats",
    {
      preHandler: authenticate,
      schema: {
        tags: ["Seats"],
        summary: "Get seat map for a showtime",
        security: [{ bearerAuth: [] }],
      },
    },
    seatHandler.getByShowtime,
  );

  app.get(
    "/showtimes/:showtimeId/ws",
    {
      websocket: true,
      schema: {
        tags: ["Seats"],
        summary: "WebSocket — real-time seat updates",
      },
    },
    seatHandler.ws,
  );
}
