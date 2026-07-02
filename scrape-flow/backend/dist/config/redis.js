"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectRedis = connectRedis;
exports.getRedisClient = getRedisClient;
exports.getRedisClientSafe = getRedisClientSafe;
const ioredis_1 = __importDefault(require("ioredis"));
const logger_1 = __importDefault(require("./logger"));
let redisClient = null;
function connectRedis() {
    const url = process.env.REDIS_URL;
    if (!url) {
        logger_1.default.warn("No REDIS_URL provided, skipping Redis connection (falling back to memory)");
        return null;
    }
    redisClient = new ioredis_1.default(url, {
        maxRetriesPerRequest: 3,
        retryStrategy(times) {
            if (times > 5)
                return null;
            return Math.min(times * 200, 2000);
        },
        lazyConnect: true,
    });
    redisClient.on("connect", () => {
        logger_1.default.info("Redis connected");
    });
    redisClient.on("error", (err) => {
        logger_1.default.error("Redis error:", err);
    });
    return redisClient;
}
function getRedisClient() {
    if (!redisClient) {
        throw new Error("Redis not initialized. Call connectRedis() first.");
    }
    return redisClient;
}
function getRedisClientSafe() {
    return redisClient;
}
//# sourceMappingURL=redis.js.map