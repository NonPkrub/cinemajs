import { bookingService } from "../services/booking.service.js";

async function handleError(reply, err) {
  if (err.status) return reply.status(err.status).send({ error: err.message });
  reply.status(500).send({ error: "Internal server error" });
}

export const bookingHandler = {
  async lock(req, reply) {
    const { seatIds } = req.body || {};
    if (!seatIds?.length)
      return reply.status(400).send({ error: "seatIds required" });
    try {
      return await bookingService.lockSeats(req.user.id, seatIds);
    } catch (err) {
      return handleError(reply, err);
    }
  },

  async confirm(req, reply) {
    const { seatIds } = req.body || {};
    if (!seatIds?.length)
      return reply.status(400).send({ error: "seatIds required" });
    try {
      const bookings = await bookingService.confirmBookings(
        req.user.id,
        seatIds,
      );
      return { success: true, bookings };
    } catch (err) {
      return handleError(reply, err);
    }
  },

  async myBookings(req) {
    return bookingService.getMyBookings(req.user.id);
  },

  async cancelLock(req, reply) {
    const { seatIds } = req.body || {};
    if (!seatIds?.length)
      return reply.status(400).send({ error: "seatIds required" });
    try {
      return await bookingService.cancelLock(req.user.id, seatIds);
    } catch (err) {
      return handleError(reply, err);
    }
  },
};
