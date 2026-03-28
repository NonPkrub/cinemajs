import { prisma } from "../plugins/prisma.js";

export const seatRepo = {
  findById: (id) => prisma.seat.findUnique({ where: { id } }),

  findByShowtime: (showtimeId) =>
    prisma.seat.findMany({
      where: { showtimeId },
      orderBy: [{ row: "asc" }, { number: "asc" }],
    }),

  updateStatus: (id, status) =>
    prisma.seat.update({ where: { id }, data: { status } }),
};
