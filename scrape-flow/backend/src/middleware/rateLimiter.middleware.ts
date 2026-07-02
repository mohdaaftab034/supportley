import rateLimit from "express-rate-limit";
import RedisStore from "rate-limit-redis";
import { getRedisClientSafe } from "../config/redis";
import { RATE_LIMITS, PLAN_LIMITS } from "../config/constants";
import { Request } from "express";

function createLimiter(
  config: { windowMs: number; max: number },
  keyPrefix: string
) {
  let store: any;
  const client = getRedisClientSafe();
  if (client) {
    try {
      store = new (RedisStore as any)({
        sendCommand: (...args: string[]) => (client as any).call(...args),
        prefix: `rl:${keyPrefix}:`,
      });
    } catch {
      store = undefined;
    }
  }

  return rateLimit({
    windowMs: config.windowMs,
    max: config.max,
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError: true,
    store,
    handler: (_req: Request, res: any) => {
      res.status(429).json({
        success: false,
        error: "Too many requests",
        retryAfter: Math.ceil(config.windowMs / 1000),
      });
    },
    keyGenerator: (req: Request) => {
      return (req as any).user?.userId ?? req.ip ?? "unknown";
    },
  });
}

export const dashboardLimiter = createLimiter(RATE_LIMITS.dashboard, "dashboard");
export const authLimiter = createLimiter(RATE_LIMITS.auth, "auth");
export const knowledgeLimiter = createLimiter(RATE_LIMITS.knowledgeSync, "kb-sync");

// Dynamic Limiter for Widget based on Plan
export const widgetLimiter = rateLimit({
  windowMs: RATE_LIMITS.widget.windowMs,
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true,
  store: getRedisClientSafe() ? new (RedisStore as any)({
    sendCommand: (...args: string[]) => (getRedisClientSafe() as any).call(...args),
    prefix: `rl:widget:`,
  }) : undefined,
  max: async (req: Request) => {
    // Determine the chatbotId from params
    const chatbotId = req.params.chatbotId;
    if (!chatbotId) return PLAN_LIMITS.starter.messagesPerMinute;

    const client = getRedisClientSafe();
    let plan = "starter";
    if (client) {
      try {
        const cachedPlan = await client.get(`chatbot:${chatbotId}:plan`);
        if (cachedPlan) {
          plan = cachedPlan;
        }
      } catch (err) {
        // Fallback gracefully on redis failure
      }
    }
    
    // Default to starter limit if unknown
    const limit = (PLAN_LIMITS as any)[plan]?.messagesPerMinute || PLAN_LIMITS.starter.messagesPerMinute;
    return limit;
  },
  handler: (_req: Request, res: any) => {
    res.status(429).json({
      success: false,
      error: "You are sending messages too quickly. Please wait a moment.",
      retryAfter: Math.ceil(RATE_LIMITS.widget.windowMs / 1000),
    });
  },
  keyGenerator: (req: Request) => {
    return (req as any).user?.userId ?? req.ip ?? "unknown";
  },
});

export const widgetAILimiter = createLimiter(RATE_LIMITS.widgetAI, "widget-ai");
