import Redis from "ioredis";

export const redis = new Redis({
  host: process.env.REDIS_HOST || "localhost",
  port: Number(process.env.REDIS_PORT) || 6379,
});

export async function acquireLock(key, ttlSeconds = 300) {
  const result = await redis.set(key, "1", "EX", ttlSeconds, "NX");
  return result === "OK";
}

export async function releaseLock(key) {
  await redis.del(key);
}

export function seatLockKey(seatId) {
  return `seat:lock:${seatId}`;
}
