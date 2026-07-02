import { getRedisClientSafe } from "../config/redis";
import Workspace from "../models/Workspace";
import { Types } from "mongoose";
import logger from "../config/logger";

const DAILY_TTL = 86400; // 24 hours

function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

function isRedisConnError(err: any): boolean {
  return err?.message?.includes("Connection is closed") ||
    err?.code === "ECONNRESET" ||
    err?.code === "ECONNREFUSED" ||
    err?.code === "EAI_AGAIN";
}

/**
 * Layer 2: Check Chatbot Daily Limit
 */
export async function checkDailyChatbotLimit(
  chatbotId: string | Types.ObjectId,
  limit: number
): Promise<{ allowed: boolean; count: number }> {
  if (limit === Infinity) return { allowed: true, count: 0 };
  
  const client = getRedisClientSafe();
  if (!client) return { allowed: true, count: 0 }; // Fallback if no redis

  try {
    const key = `rl:chatbot:${chatbotId.toString()}:daily:${getTodayStr()}`;
    const count = await client.get(key);
    
    const current = count ? parseInt(count, 10) : 0;
    return { allowed: current < limit, count: current };
  } catch (err: any) {
    if (isRedisConnError(err)) {
      logger.warn("Redis connection error in checkDailyChatbotLimit, allowing request:", err.message);
      return { allowed: true, count: 0 };
    }
    throw err;
  }
}

export async function incrementDailyChatbotLimit(
  chatbotId: string | Types.ObjectId
): Promise<void> {
  const client = getRedisClientSafe();
  if (!client) return;

  try {
    const key = `rl:chatbot:${chatbotId.toString()}:daily:${getTodayStr()}`;
    const count = await client.incr(key);
    if (count === 1) {
      await client.expire(key, DAILY_TTL);
    }
  } catch (err: any) {
    if (isRedisConnError(err)) {
      logger.warn("Redis connection error in incrementDailyChatbotLimit, skipping:", err.message);
      return;
    }
    throw err;
  }
}

/**
 * Paid AI Token Budget Checking and Tracking
 */
export async function checkPaidTokenBudget(
  workspaceId: string | Types.ObjectId,
  limit: number
): Promise<boolean> {
  if (limit === Infinity) return true;
  if (limit === 0) return false;

  const client = getRedisClientSafe();
  if (!client) {
    // Fallback to DB check
    const ws = await Workspace.findById(workspaceId).lean();
    return (ws?.usage?.paidTokensUsedThisMonth || 0) < limit;
  }

  try {
    const key = `rl:workspace:${workspaceId.toString()}:paid_tokens`;
    
    // If not in redis, load from DB
    let tokensStr = await client.get(key);
    if (tokensStr === null) {
      const ws = await Workspace.findById(workspaceId).lean();
      const dbTokens = ws?.usage?.paidTokensUsedThisMonth || 0;
      await client.set(key, dbTokens.toString(), "EX", 30 * 24 * 60 * 60); // 30 days
      tokensStr = dbTokens.toString();
    }

    const current = parseInt(tokensStr, 10);
    return current < limit;
  } catch (err: any) {
    if (isRedisConnError(err)) {
      logger.warn("Redis connection error in checkPaidTokenBudget, falling back to DB:", err.message);
      const ws = await Workspace.findById(workspaceId).lean();
      return (ws?.usage?.paidTokensUsedThisMonth || 0) < limit;
    }
    throw err;
  }
}

export async function incrementPaidTokenBudget(
  workspaceId: string | Types.ObjectId,
  tokens: number
): Promise<void> {
  const client = getRedisClientSafe();
  if (!client) {
    await Workspace.updateOne(
      { _id: workspaceId },
      { $inc: { "usage.paidTokensUsedThisMonth": tokens } }
    );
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
          await Workspace.updateOne(
            { _id: workspaceId },
            { $inc: { "usage.paidTokensUsedThisMonth": accumulated } }
          );
        }
      }
    }
  } catch (err: any) {
    if (isRedisConnError(err)) {
      logger.warn("Redis connection error in incrementPaidTokenBudget, skipping:", err.message);
      return;
    }
    throw err;
  }
}
