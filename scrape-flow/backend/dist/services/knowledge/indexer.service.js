"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.indexContent = indexContent;
const KnowledgeSource_1 = __importDefault(require("../../models/KnowledgeSource"));
const KnowledgeChunk_1 = __importDefault(require("../../models/KnowledgeChunk"));
const embedding_service_1 = require("../ai/embedding.service");
async function indexContent(options) {
    const { sourceId, workspaceId, chatbotId, content, pageUrl, pageTitle } = options;
    await KnowledgeChunk_1.default.deleteMany({ sourceId });
    const chunks = (0, embedding_service_1.chunkText)(content, 800);
    let totalTokens = 0;
    for (let i = 0; i < chunks.length; i++) {
        const keywords = (0, embedding_service_1.extractKeywords)(chunks[i]);
        const tokenCount = Math.ceil(chunks[i].length / 4);
        await KnowledgeChunk_1.default.create({
            sourceId,
            workspaceId,
            chatbotId,
            content: chunks[i],
            pageUrl,
            pageTitle,
            chunkIndex: i,
            keywords,
            tokenCount,
        });
        totalTokens += tokenCount;
    }
    await KnowledgeSource_1.default.findByIdAndUpdate(sourceId, {
        status: "active",
        chunksCount: chunks.length,
        tokenCount: totalTokens,
        sizeBytes: Buffer.byteLength(content, "utf-8"),
        lastSyncedAt: new Date(),
    });
}
//# sourceMappingURL=indexer.service.js.map