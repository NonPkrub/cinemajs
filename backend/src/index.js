import Fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import websocket from "@fastify/websocket";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { prisma } from "./plugins/prisma.js";
import { redis } from "./plugins/redis.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { requestLogger } from "./middleware/logger.middleware.js";
import authRoutes from "./routes/auth.route.js";
import movieRoutes from "./routes/movie.route.js";
import bookingRoutes from "./routes/booking.route.js";
import adminRoutes from "./routes/admin.route.js";
import seatRoutes from "./routes/seat.route.js";

const app = Fastify({ logger: true });

// Plugins
await app.register(cors, { origin: "*" });
await app.register(jwt, {
  secret: process.env.JWT_SECRET || "cinema-secret-key",
});
await app.register(websocket);
await app.register(swagger, {
  openapi: {
    info: { title: "Cinema Booking API", version: "1.0.0" },
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
    security: [{ bearerAuth: [] }],
  },
});
await app.register(swaggerUi, {
  routePrefix: "/docs",
  uiConfig: { docExpansion: "list" },
});

// Global middleware
app.addHook("onRequest", requestLogger);
app.setErrorHandler(errorHandler);

// Routes
await app.register(authRoutes, { prefix: "/api/auth" });
await app.register(movieRoutes, { prefix: "/api/movies" });
await app.register(bookingRoutes, { prefix: "/api/bookings" });
await app.register(adminRoutes, { prefix: "/api/admin" });
await app.register(seatRoutes, { prefix: "/api" });

// Root
app.get("/", async () => ({
  name: "Cinema Booking API",
  version: "1.0.0",
  status: "ok",
  docs: "/docs",
  endpoints: {
    health: "/health",
    auth: "/api/auth/login",
    movies: "/api/movies",
    bookings: "/api/bookings/my",
    admin: "/api/admin/bookings",
  },
}));

// Health check
app.get("/health", async () => {
  const checks = { api: "ok", db: "ok", redis: "ok" };
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    checks.db = "error";
  }
  try {
    await redis.ping();
  } catch {
    checks.redis = "error";
  }
  const healthy = Object.values(checks).every((v) => v === "ok");
  return { status: healthy ? "ok" : "degraded", checks };
});

try {
  await app.listen({ port: Number(process.env.PORT) || 3000, host: "0.0.0.0" });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
