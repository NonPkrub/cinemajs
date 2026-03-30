import { bookingHandler } from "../handlers/booking.handler.js";
import { authenticate } from "../middleware/auth.middleware.js";

export default async function bookingRoutes(app) {
  app.post(
    "/lock",
    {
      preHandler: authenticate,
      schema: {
        tags: ["Bookings"],
        summary: "Lock seats (5 min)",
        security: [{ bearerAuth: [] }],
        body: {
          type: "object",
          properties: { seatIds: { type: "array", items: { type: "string" } } },
          required: ["seatIds"],
        },
      },
    },
    bookingHandler.lock,
  );

  app.post(
    "/confirm",
    {
      preHandler: authenticate,
      schema: {
        tags: ["Bookings"], 
        summary: "Confirm booking (mock payment)",
        security: [{ bearerAuth: [] }],
        body: {
          type: "object",
          properties: { seatIds: { type: "array", items: { type: "string" } } },
          required: ["seatIds"],
        },
      },
    },
    bookingHandler.confirm,
  );

  // route.js
  app.post(
    "/cancel",
    {
      preHandler: authenticate,
      schema: {
        tags: ["Bookings"],
        summary: "Cancel seat lock",
        security: [{ bearerAuth: [] }],
        body: {
          type: "object",
          properties: { seatIds: { type: "array", items: { type: "string" } } },
          required: ["seatIds"],
        },
      },
    },
    bookingHandler.cancelLock,
  );

  app.get(
    "/my",
    {
      preHandler: authenticate,
      schema: {
        tags: ["Bookings"],
        summary: "Get my bookings",
        security: [{ bearerAuth: [] }],
      },
    },
    bookingHandler.myBookings,
  );
}
