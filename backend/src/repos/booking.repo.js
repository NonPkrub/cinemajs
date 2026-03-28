import { prisma } from "../plugins/prisma.js";

export const bookingRepo = {
  create: (userId, seatId) =>
    prisma.booking.create({ data: { userId, seatId, status: "CONFIRMED" } }),

  findByUser: (userId) =>
    prisma.booking.findMany({
      where: { userId },
      include: {
        seat: { include: { showtime: { include: { movie: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),

  findAll: (where = {}) =>
    prisma.booking.findMany({
      where,
      include: {
        user: { select: { id: true, email: true, name: true } },
        seat: { include: { showtime: { include: { movie: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
};
