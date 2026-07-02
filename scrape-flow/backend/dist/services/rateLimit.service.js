"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkDailyChatbotLimit = checkDailyChatbotLimit;
exports.incrementDailyChatbotLimit = incrementDailyChatbotLimit;
exports.checkPaidTokenBudget = checkPaidTokenBudget;
exports.incrementPaidTokenBudget = incrementPaidTokenBudget;
const redis_1 = require("../config/redis");
const Workspace_1 = __importDefault(require("../models/Workspace"));
const logger_1 = __importDefault(require("../config/logger"));
const DAILY_TTL = 86400; // 24 hours
function getTodayStr() {
    return new Date().toISOString().split("T")[0];
}
function isRedisConnError(err) {
    return err?.message?.includes("Connection is closed") ||
        err?.code === "ECONNRESET" ||
        err?.code === "ECONNREFUSED" ||
        err?.code === "EAI_AGAIN";
}
/**
 * Layer 2: Check Chatbot Daily Limit
 */
async function checkDailyChatbotLimit(chatbotId, limit) {
    if (limit === Infinity)
        return { allowed: true, count: 0 };
    const client = (0, redis_1.getRedisClientSafe)();
    if (!client)
        return { allowed: true, count: 0 }; // Fallback if no redis
    try {
        const key = `rl:chatbot:${chatbotId.toString()}:daily:${getTodayStr()}`;
        const count = await client.get(key);
        const current = count ? parseInt(count, 10) : 0;
        return { allowed: current < limit, count: current };
    }
    catch (err) {
        if (isRedisConnError(err)) {
            logger_1.default.warn("Redis connection error in checkDailyChatbotLimit, allowing request:", err.message);
            return { allowed: true, count: 0 };
        }
        throw err;
    }
}
async function incrementDailyChatbotLimit(chatbotId) {
    const client = (0, redis_1.getRedisClientSafe)();
    if (!client)
        return;
    try {
        const key = `rl:chatbot:${chatbotId.toString()}:daily:${getTodayStr()}`;
        const count = await client.incr(key);
        if (count === 1) {
            await client.expire(key, DAILY_TTL);
        }
    }
    catch (err) {
        if (isRedisConnError(err)) {
            logger_1.default.warn("Redis connection error in incrementDailyChatbotLimit, skipping:", err.message);
            return;
        }
        throw err;
    }
}
/**
 * Paid AI Token Budget Checking and Tracking
 */
async function checkPaidTokenBudget(workspaceId, limit) {
    if (limit === Infinity)
        return true;
    if (limit === 0)
        return false;
    const client = (0, redis_1.getRedisClientSafe)();
    if (!client) {
        // Fallback to DB check
        const ws = await Workspace_1.default.findById(workspaceId).lean();
        return (ws?.usage?.paidTokensUsedThisMonth || 0) < limit;
    }
    try {
        const key = `rl:workspace:${workspaceId.toString()}:paid_tokens`;
        // If not in redis, load from DB
        let tokensStr = await client.get(key);
        if (tokensStr === null) {
            const ws = await Workspace_1.default.findById(workspaceId).lean();
            const dbTokens = ws?.usage?.paidTokensUsedThisMonth || 0;
            await client.set(key, dbTokens.toString(), "EX", 30 * 24 * 60 * 60); // 30 days
            tokensStr = dbTokens.toString();
        }
        const current = parseInt(tokensStr, 10);
        return current < limit;
    }
    catch (err) {
        if (isRedisConnError(err)) {
            logger_1.default.warn("Redis connection error in checkPaidTokenBudget, falling back to DB:", err.message);
            const ws = await Workspace_1.default.findById(workspaceId).lean();
            return (ws?.usage?.paidTokensUsedThisMonth || 0) < limit;
        }
        throw err;
    }
}
async function incrementPaidTokenBudget(workspaceId, tokens) {
    const client = (0, redis_1.getRedisClientSafe)();
    if (!client) {
        await Workspace_1.default.updateOne({ _id: workspaceId }, { $inc: { "usage.paidTokensUsedThisMonth": tokens } });
        return;
    }
    try {
        const key = `rl:workspace:${workspaceId.toString()}:paid_tokens`;
        await client.incrby(key, tokens);
        // Sync to MongoDB logic (every 10 requests)
        const syncKey = `rl:workspace:${workspaceId.toString()}:sync_counter`;
        const syncCount = await client.incr(syncKey);
        // also add to an accumulator for DB sync
        const accumKey = `rl:workspace:${workspaceId.toString()}:paid_tokens_accum`;
        await client.incrby(accumKey, tokens);
        if (syncCount >= 10) {
            // Time to sync
            await client.del(syncKey);
            const accumulatedStr = await client.get(accumKey);
            if (accumulatedStr) {
                const accumulated = parseInt(accumulatedStr, 10);
                await client.del(accumKey);
                if (accumulated > 0) {
                    await Workspace_1.default.updateOne({ _id: workspaceId }, { $inc: { "usage.paidTokensUsedThisMonth": accumulated } });
                }
            }
        }
    }
    catch (err) {
        if (isRedisConnError(err)) {
            logger_1.default.warn("Redis connection error in incrementPaidTokenBudget, skipping:", err.message);
            return;
        }
        throw err;
    }
}
//# sourceMappingURL=rateLimit.service.js.map