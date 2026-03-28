import { prisma } from "../plugins/prisma.js";

export const userRepo = {
  findByEmail: (email) => prisma.user.findUnique({ where: { email } }),

  findById: (id) => prisma.user.findUnique({ where: { id } }),

  create: (email, name, role) =>
    prisma.user.create({ data: { email, name, role } }),
};
