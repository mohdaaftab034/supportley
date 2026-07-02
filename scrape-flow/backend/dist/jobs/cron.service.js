"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeCronJobs = initializeCronJobs;
const node_cron_1 = __importDefault(require("node-cron"));
const Workspace_1 = __importDefault(require("../models/Workspace"));
const redis_1 = require("../config/redis");
function initializeCronJobs() {
    // Monthly Reset Job
    // Runs at midnight on the 1st of every month
    node_cron_1.default.schedule("0 0 1 * *", async () => {
        console.log("[Cron] Running monthly reset job...");
        try {
            await Workspace_1.default.updateMany({}, {
                $set: {
                    "usage.conversationsThisMonth": 0,
                    "usage.conversationsResetAt": new Date(),
                    "usage.paidTokensUsedThisMonth": 0,
                    "usage.paidTokensResetAt": new Date(),
                },
            });
            // Clean up monthly redis counters
            const redis = (0, redis_1.getRedisClientSafe)();
            if (redis) {
                const keys = await redis.keys("rl:workspace:*:paid_tokens*");
                if (keys.length > 0) {
                    await redis.del(...keys);
                }
            }
            console.log("[Cron] Monthly reset job completed.");
        }
        catch (error) {
            console.error("[Cron] Error in monthly reset job:", error);
        }
    });
    // Daily Cleanup Job
    // Runs at midnight every day
    node_cron_1.default.schedule("0 0 * * *", async () => {
        console.log("[Cron] Running daily cleanup job...");
        try {
            // Redis daily counters automatically expire via TTL, but we could do any other daily cleanup here
        }
        catch (error) {
            console.error("[Cron] Error in daily cleanup job:", error);
        }
    });
    // Weekly Analytics Rollup Job
    // Runs every Sunday at midnight
    node_cron_1.default.schedule("0 0 * * 0", async () => {
        console.log("[Cron] Running weekly analytics rollup job...");
        try {
            // In a real scenario, this would aggregate raw AnalyticsEvent documents into daily summaries.
            // Currently raw events auto-delete after 90 days via TTL index in MongoDB.
        }
        catch (error) {
            console.error("[Cron] Error in weekly analytics rollup job:", error);
        }
    });
    console.log("[Cron] Scheduled jobs initialized.");
}
//# sourceMappingURL=cron.service.js.map