"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.crawlWebsite = crawlWebsite;
const cheerio = __importStar(require("cheerio"));
const axios_1 = __importDefault(require("axios"));
const KnowledgeSource_1 = __importDefault(require("../../models/KnowledgeSource"));
const KnowledgeChunk_1 = __importDefault(require("../../models/KnowledgeChunk"));
const embedding_service_1 = require("../ai/embedding.service");
async function crawlWebsite(sourceId, startUrl, settings) {
    const source = await KnowledgeSource_1.default.findById(sourceId);
    if (!source)
        return;
    await source.updateOne({ status: "processing" });
    const visited = new Set();
    const queue = [
        { url: startUrl, depth: 0 },
    ];
    let pagesIndexed = 0;
    let totalTokens = 0;
    while (queue.length > 0 && pagesIndexed < 200) {
        const item = queue.shift();
        if (!item)
            continue;
        const { url, depth } = item;
        if (visited.has(url) || depth > settings.maxDepth)
            continue;
        try {
            const urlPath = new URL(url).pathname;
            if (settings.excludePaths.some((p) => urlPath.startsWith(p)))
                continue;
            if (settings.includePaths.length > 0 &&
                !settings.includePaths.some((p) => urlPath.startsWith(p)))
                continue;
        }
        catch {
            continue;
        }
        visited.add(url);
        try {
            const response = await axios_1.default.get(url, { timeout: 10_000 });
            const $ = cheerio.load(response.data);
            $("nav, footer, header, script, style, .sidebar, .nav, #nav").remove();
            const title = $("title").text().trim() || $("h1").first().text().trim();
            const text = $("main, article, .content, body")
                .first()
                .text()
                .replace(/\s+/g, " ")
                .trim();
            if (text.length > 100) {
                const chunks = (0, embedding_service_1.chunkText)(text, 800);
                for (let i = 0; i < chunks.length; i++) {
                    const keywords = (0, embedding_service_1.extractKeywords)(chunks[i]);
                    await KnowledgeChunk_1.default.create({
                        sourceId,
                        workspaceId: source.workspaceId,
                        chatbotId: source.chatbotId,
                        content: chunks[i],
                        pageUrl: url,
                        pageTitle: title,
                        chunkIndex: i,
                        keywords,
                        tokenCount: Math.ceil(chunks[i].length / 4),
                    });
                    totalTokens += Math.ceil(chunks[i].length / 4);
                }
                pagesIndexed++;
            }
            if (depth < settings.maxDepth) {
                $("a[href]").each((_, el) => {
                    const href = $(el).attr("href");
                    if (!href)
                        return;
                    try {
                        const absUrl = new URL(href, startUrl).href;
                        if (absUrl.startsWith(new URL(startUrl).origin)) {
                            queue.push({ url: absUrl, depth: depth + 1 });
                        }
                    }
                    catch {
                        // Skip invalid URLs
                    }
                });
            }
        }
        catch {
            // Skip failed URLs
        }
        await new Promise((r) => setTimeout(r, 300));
    }
    await source.updateOne({
        status: "active",
        pagesIndexed,
        tokenCount: totalTokens,
        lastSyncedAt: new Date(),
    });
}
//# sourceMappingURL=crawler.service.js.map