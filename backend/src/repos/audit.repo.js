import { prisma } from "../plugins/prisma.js";

export const auditRepo = {
  create: (event, data = {}) =>
    prisma.auditLog.create({ data: { event, ...data } }).catch(() => {}),

  findAll: (where = {}) =>
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
};
