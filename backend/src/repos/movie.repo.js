import { prisma } from "../plugins/prisma.js";

export const movieRepo = {
  findAll: () => prisma.movie.findMany({ include: { showtimes: true } }),

  findById: (id) =>
    prisma.movie.findUnique({
      where: { id },
      include: { showtimes: { orderBy: { startTime: "asc" } } },
    }),

  create: (data) => prisma.movie.create({ data, include: { showtimes: true } }),
};
