"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.widgetAILimiter = exports.widgetLimiter = exports.knowledgeLimiter = exports.authLimiter = exports.dashboardLimiter = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const rate_limit_redis_1 = __importDefault(require("rate-limit-redis"));
const redis_1 = require("../config/redis");
const constants_1 = require("../config/constants");
function createLimiter(config, keyPrefix) {
    let store;
    const client = (0, redis_1.getRedisClientSafe)();
    if (client) {
        try {
            store = new rate_limit_redis_1.default({
                sendCommand: (...args) => client.call(...args),
                prefix: `rl:${keyPrefix}:`,
            });
        }
        catch {
            store = undefined;
        }
    }
    return (0, express_rate_limit_1.default)({
        windowMs: config.windowMs,
        max: config.max,
        standardHeaders: true,
        legacyHeaders: false,
        passOnStoreError: true,
        store,
        handler: (_req, res) => {
            res.status(429).json({
                success: false,
                error: "Too many requests",
                retryAfter: Math.ceil(config.windowMs / 1000),
            });
        },
        keyGenerator: (req) => {
            return req.user?.userId ?? req.ip ?? "unknown";
        },
    });
}
exports.dashboardLimiter = createLimiter(constants_1.RATE_LIMITS.dashboard, "dashboard");
exports.authLimiter = createLimiter(constants_1.RATE_LIMITS.auth, "auth");
exports.knowledgeLimiter = createLimiter(constants_1.RATE_LIMITS.knowledgeSync, "kb-sync");
// Dynamic Limiter for Widget based on Plan
exports.widgetLimiter = (0, express_rate_limit_1.default)({
    windowMs: constants_1.RATE_LIMITS.widget.windowMs,
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError: true,
    store: (0, redis_1.getRedisClientSafe)() ? new rate_limit_redis_1.default({
        sendCommand: (...args) => (0, redis_1.getRedisClientSafe)().call(...args),
        prefix: `rl:widget:`,
    }) : undefined,
    max: async (req) => {
        // Determine the chatbotId from params
        const chatbotId = req.params.chatbotId;
        if (!chatbotId)
            return constants_1.PLAN_LIMITS.starter.messagesPerMinute;
        const client = (0, redis_1.getRedisClientSafe)();
        let plan = "starter";
        if (client) {
            try {
                const cachedPlan = await client.get(`chatbot:${chatbotId}:plan`);
                if (cachedPlan) {
                    plan = cachedPlan;
                }
            }
            catch (err) {
                // Fallback gracefully on redis failure
            }
        }
        // Default to starter limit if unknown
        const limit = constants_1.PLAN_LIMITS[plan]?.messagesPerMinute || constants_1.PLAN_LIMITS.starter.messagesPerMinute;
        return limit;
    },
    handler: (_req, res) => {
        res.status(429).json({
            success: false,
            error: "You are sending messages too quickly. Please wait a moment.",
            retryAfter: Math.ceil(constants_1.RATE_LIMITS.widget.windowMs / 1000),
        });
    },
    keyGenerator: (req) => {
        return req.user?.userId ?? req.ip ?? "unknown";
    },
});
exports.widgetAILimiter = createLimiter(constants_1.RATE_LIMITS.widgetAI, "widget-ai");
//# sourceMappingURL=rateLimiter.middleware.js.map