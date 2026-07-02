"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateWidgetOrigin = validateWidgetOrigin;
const Chatbot_1 = __importDefault(require("../models/Chatbot"));
const apiResponse_1 = require("../utils/apiResponse");
const redis_1 = require("../config/redis");
const LOCAL_DOMAINS = [
    "localhost",
    "127.0.0.1",
    "0.0.0.0",
    "::1",
];
const LOCAL_PORT_PATTERNS = [
    /^localhost(:\d+)?$/,
    /^127\.0\.0\.1(:\d+)?$/,
    /^192\.168\.\d+\.\d+(:\d+)?$/,
    /^10\.\d+\.\d+\.\d+(:\d+)?$/,
];
function isLocalRequest(host) {
    if (LOCAL_DOMAINS.includes(host))
        return true;
    return LOCAL_PORT_PATTERNS.some((p) => p.test(host));
}
async function logDevRequest(chatbotMongoId, host) {
    try {
        const redis = (0, redis_1.getRedisClientSafe)();
        if (!redis)
            return;
        const key = `dev_requests:${chatbotMongoId}`;
        await redis.lpush(key, JSON.stringify({ host, timestamp: Date.now() }));
        await redis.ltrim(key, 0, 49);
        await redis.expire(key, 3600);
    }
    catch {
        // dev logging is best-effort
    }
}
async function validateWidgetOrigin(req, res, next) {
    const chatbotId = req.params.chatbotId;
    const origin = req.headers.origin ?? req.headers.referer ?? "";
    try {
        const chatbot = await Chatbot_1.default.findById(chatbotId);
        if (!chatbot || !chatbot.isActive) {
            (0, apiResponse_1.sendError)(res, "Chatbot not found", 404);
            return;
        }
        let requestHost = "";
        try {
            if (origin)
                requestHost = new URL(origin).host.toLowerCase();
        }
        catch { }
        const requestDomain = requestHost.split(":")[0];
        const isLocal = isLocalRequest(requestDomain) || isLocalRequest(requestHost);
        if (isLocal) {
            req.isDevMode = true;
            req.chatbot = chatbot;
            logDevRequest(chatbot._id.toString(), requestHost || requestDomain);
            next();
            return;
        }
        if (process.env.NODE_ENV === "production" &&
            chatbot.allowedDomains.length > 0) {
            const allowed = chatbot.allowedDomains.some((d) => origin.includes(d));
            if (!allowed) {
                (0, apiResponse_1.sendError)(res, "Domain not allowed", 403);
                return;
            }
        }
        if (chatbot.workspaceId) {
            // populate to get the plan
            const populatedChatbot = await Chatbot_1.default.findById(chatbot._id).populate("workspaceId", "plan").lean();
            const plan = populatedChatbot?.workspaceId?.plan || "starter";
            const redis = (0, redis_1.getRedisClientSafe)();
            if (redis) {
                await redis.set(`chatbot:${chatbotId}:plan`, plan, "EX", 3600);
            }
        }
        req.chatbot = chatbot;
        next();
    }
    catch (error) {
        (0, apiResponse_1.sendError)(res, "Error validating widget origin", 500);
    }
}
//# sourceMappingURL=widgetAuth.middleware.js.map