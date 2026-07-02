import { getRedisClientSafe } from "../../config/redis";
import Chatbot from "../../models/Chatbot";

const CACHE_TTL = 300;

export async function getCachedChatbot(chatbotId: string) {
  const cacheKey = `chatbot:config:${chatbotId}`;

  const redisClient = getRedisClientSafe();
  if (redisClient) {
    try {
      const cached = await redisClient.get(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch {
      // Redis unavailable, fall through to DB
    }
  }

  const chatbot = await Chatbot.findById(chatbotId)
    .select("name behavior appearance workspaceId allowedDomains isActive")
    .lean();

  if (!chatbot) return null;

  if (redisClient) {
    try {
      await redisClient.setex(cacheKey, CACHE_TTL, JSON.stringify(chatbot));
    } catch {
      // Cache write failure is non-critical
    }
  }

  return chatbot;
}

export async function invalidateChatbotCache(chatbotId: string) {
  const redisClient = getRedisClientSafe();
  if (!redisClient) return;
  try {
    await redisClient.del(`chatbot:config:${chatbotId}`);
  } catch {
    // Non-critical
  }
}
