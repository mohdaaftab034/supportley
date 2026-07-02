"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCachedChatbot = getCachedChatbot;
exports.invalidateChatbotCache = invalidateChatbotCache;
const redis_1 = require("../../config/redis");
const Chatbot_1 = __importDefault(require("../../models/Chatbot"));
const CACHE_TTL = 300;
async function getCachedChatbot(chatbotId) {
    const cacheKey = `chatbot:config:${chatbotId}`;
    const redisClient = (0, redis_1.getRedisClientSafe)();
    if (redisClient) {
        try {
            const cached = await redisClient.get(cacheKey);
            if (cached)
                return JSON.parse(cached);
        }
        catch {
            // Redis unavailable, fall through to DB
        }
    }
    const chatbot = await Chatbot_1.default.findById(chatbotId)
        .select("name behavior appearance workspaceId allowedDomains isActive")
        .lean();
    if (!chatbot)
        return null;
    if (redisClient) {
        try {
            await redisClient.setex(cacheKey, CACHE_TTL, JSON.stringify(chatbot));
        }
        catch {
            // Cache write failure is non-critical
        }
    }
    return chatbot;
}
async function invalidateChatbotCache(chatbotId) {
    const redisClient = (0, redis_1.getRedisClientSafe)();
    if (!redisClient)
        return;
    try {
        await redisClient.del(`chatbot:config:${chatbotId}`);
    }
    catch {
        // Non-critical
    }
}
//# sourceMappingURL=chatbotCache.service.js.map