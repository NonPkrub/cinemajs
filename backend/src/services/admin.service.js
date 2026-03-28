import { bookingRepo } from "../repos/booking.repo.js";
import { auditRepo } from "../repos/audit.repo.js";

export const adminService = {
  getBookings: ({ userId, movieId, date } = {}) => {
    const where = {};
    if (userId) where.userId = userId;
    if (movieId || date) {
      where.seat = { showtime: {} };
      if (movieId) where.seat.showtime.movieId = movieId;
      if (date) {
        const start = new Date(date);
        const end = new Date(date);
        end.setDate(end.getDate() + 1);
        where.seat.showtime.startTime = { gte: start, lt: end };
      }
    }
    return bookingRepo.findAll(where);
  },

  getLogs: ({ event } = {}) => auditRepo.findAll(event ? { event } : {}),
};
