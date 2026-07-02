import Redis from "ioredis";
import logger from "./logger";

let redisClient: Redis | null = null;

export function connectRedis(): Redis | null {
  const url = process.env.REDIS_URL;
  if (!url) {
    logger.warn("No REDIS_URL provided, skipping Redis connection (falling back to memory)");
    return null;
  }

  redisClient = new Redis(url, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      if (times > 5) return null;
      return Math.min(times * 200, 2000);
    },
    lazyConnect: true,
  });

  redisClient.on("connect", () => {
    logger.info("Redis connected");
  });

  redisClient.on("error", (err) => {
    logger.error("Redis error:", err);
  });

  return redisClient;
}

export function getRedisClient(): Redis {
  if (!redisClient) {
    throw new Error("Redis not initialized. Call connectRedis() first.");
  }
  return redisClient;
}

export function getRedisClientSafe(): Redis | null {
  return redisClient;
}
