"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.queueKnowledgeSync = queueKnowledgeSync;
const bull_1 = __importDefault(require("bull"));
const KnowledgeSource_1 = __importDefault(require("../models/KnowledgeSource"));
const crawler_service_1 = require("../services/knowledge/crawler.service");
const logger_1 = __importDefault(require("../config/logger"));
const knowledgeSyncQueue = new bull_1.default("knowledge-sync", process.env.REDIS_URL || "redis://localhost:6379");
knowledgeSyncQueue.process(async (job) => {
    const { sourceId } = job.data;
    logger_1.default.info(`Processing knowledge sync for source: ${sourceId}`);
    const source = await KnowledgeSource_1.default.findById(sourceId);
    if (!source) {
        throw new Error(`Knowledge source ${sourceId} not found`);
    }
    if (source.type === "website" && source.url) {
        await (0, crawler_service_1.crawlWebsite)(sourceId, source.url, source.crawlSettings || {
            maxDepth: 2,
            includePaths: [],
            excludePaths: [],
        });
    }
});
async function queueKnowledgeSync(sourceId) {
    await knowledgeSyncQueue.add({ sourceId }, {
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
        removeOnComplete: true,
    });
}
exports.default = knowledgeSyncQueue;
//# sourceMappingURL=knowledgeSync.worker.js.map