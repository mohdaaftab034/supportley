"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getKnowledgeSources = getKnowledgeSources;
exports.addUrlSource = addUrlSource;
exports.uploadFile = uploadFile;
exports.addArticle = addArticle;
exports.addNotionSource = addNotionSource;
exports.addGoogleDocSource = addGoogleDocSource;
exports.addApiEndpointSource = addApiEndpointSource;
exports.getKnowledgeSource = getKnowledgeSource;
exports.updateKnowledgeSource = updateKnowledgeSource;
exports.deleteKnowledgeSource = deleteKnowledgeSource;
exports.syncKnowledgeSource = syncKnowledgeSource;
exports.testKnowledge = testKnowledge;
const path_1 = __importDefault(require("path"));
const KnowledgeSource_1 = __importDefault(require("../models/KnowledgeSource"));
const KnowledgeChunk_1 = __importDefault(require("../models/KnowledgeChunk"));
const Chatbot_1 = __importDefault(require("../models/Chatbot"));
const apiResponse_1 = require("../utils/apiResponse");
const crawler_service_1 = require("../services/knowledge/crawler.service");
const indexer_service_1 = require("../services/knowledge/indexer.service");
const parser_service_1 = require("../services/knowledge/parser.service");
const notion_service_1 = require("../services/knowledge/notion.service");
const googleDocs_service_1 = require("../services/knowledge/googleDocs.service");
const apiFetch_service_1 = require("../services/knowledge/apiFetch.service");
const rag_service_1 = require("../services/ai/rag.service");
const aiRouter_service_1 = require("../services/ai/aiRouter.service");
const promptBuilder_service_1 = require("../services/ai/promptBuilder.service");
async function getKnowledgeSources(req, res, next) {
    try {
        const sources = await KnowledgeSource_1.default.find({ chatbotId: req.params.cId, workspaceId: req.params.wId }).sort({ createdAt: -1 });
        (0, apiResponse_1.sendSuccess)(res, sources);
    }
    catch (error) {
        next(error);
    }
}
async function addUrlSource(req, res, next) {
    try {
        const { name, url, crawlSettings } = req.validatedBody;
        const source = await KnowledgeSource_1.default.create({
            workspaceId: req.params.wId,
            chatbotId: req.params.cId,
            type: "website",
            name,
            url,
            crawlSettings,
            status: "pending",
        });
        (0, crawler_service_1.crawlWebsite)(source._id.toString(), url, crawlSettings).catch(() => { });
        (0, apiResponse_1.sendSuccess)(res, source, 201);
    }
    catch (error) {
        next(error);
    }
}
async function uploadFile(req, res, next) {
    try {
        const file = req.file;
        if (!file) {
            (0, apiResponse_1.sendError)(res, "No file uploaded", 400);
            return;
        }
        const ext = path_1.default.extname(file.originalname).toLowerCase();
        let fileType;
        if (ext === ".pdf")
            fileType = "pdf";
        else if (ext === ".docx")
            fileType = "docx";
        else if (ext === ".csv")
            fileType = "csv";
        else if (ext === ".md")
            fileType = "md";
        else
            fileType = "txt";
        const source = await KnowledgeSource_1.default.create({
            workspaceId: req.params.wId,
            chatbotId: req.params.cId,
            type: fileType,
            name: file.originalname,
            storagePath: file.path || file.path,
            sizeBytes: file.size,
            status: "processing",
        });
        if (file.buffer) {
            let parsed;
            if (fileType === "pdf") {
                parsed = await (0, parser_service_1.parsePdfFile)(file.buffer, file.originalname);
            }
            else if (fileType === "docx") {
                parsed = await (0, parser_service_1.parseDocxFile)(file.buffer, file.originalname);
            }
            else {
                const content = file.buffer.toString("utf-8");
                if (fileType === "csv") {
                    parsed = (0, parser_service_1.parseCsvFile)(content, file.originalname);
                }
                else if (fileType === "md") {
                    parsed = (0, parser_service_1.parseMarkdownFile)(content, file.originalname);
                }
                else {
                    parsed = (0, parser_service_1.parseTextFile)(content, file.originalname);
                }
            }
            await (0, indexer_service_1.indexContent)({
                sourceId: source._id.toString(),
                workspaceId: req.params.wId,
                chatbotId: req.params.cId,
                content: parsed.content,
                pageTitle: parsed.title,
            });
        }
        (0, apiResponse_1.sendSuccess)(res, source, 201);
    }
    catch (error) {
        next(error);
    }
}
async function addArticle(req, res, next) {
    try {
        const { title, content } = req.validatedBody;
        const source = await KnowledgeSource_1.default.create({
            workspaceId: req.params.wId,
            chatbotId: req.params.cId,
            type: "article",
            name: title,
            articleTitle: title,
            articleContent: content,
            status: "processing",
        });
        await (0, indexer_service_1.indexContent)({
            sourceId: source._id.toString(),
            workspaceId: req.params.wId,
            chatbotId: req.params.cId,
            content,
            pageTitle: title,
        });
        (0, apiResponse_1.sendSuccess)(res, source, 201);
    }
    catch (error) {
        next(error);
    }
}
async function addNotionSource(req, res, next) {
    try {
        const { name, integrationToken, pageIds, databaseId } = req.body;
        if (!integrationToken) {
            (0, apiResponse_1.sendError)(res, "Notion integration token is required", 400);
            return;
        }
        const source = await KnowledgeSource_1.default.create({
            workspaceId: req.params.wId,
            chatbotId: req.params.cId,
            type: "notion",
            name: name || "Notion Import",
            notionConfig: { integrationToken, pageIds: pageIds || [], databaseId },
            status: "pending",
        });
        (0, notion_service_1.fetchNotionPages)(source._id.toString()).catch(() => { });
        (0, apiResponse_1.sendSuccess)(res, source, 201);
    }
    catch (error) {
        next(error);
    }
}
async function addGoogleDocSource(req, res, next) {
    try {
        const { name, docId, accessToken } = req.body;
        if (!docId) {
            (0, apiResponse_1.sendError)(res, "Google Doc ID is required", 400);
            return;
        }
        const source = await KnowledgeSource_1.default.create({
            workspaceId: req.params.wId,
            chatbotId: req.params.cId,
            type: "googleDoc",
            name: name || "Google Doc Import",
            googleDocConfig: { docId, accessToken },
            status: "pending",
        });
        (0, googleDocs_service_1.fetchGoogleDoc)(source._id.toString()).catch(() => { });
        (0, apiResponse_1.sendSuccess)(res, source, 201);
    }
    catch (error) {
        next(error);
    }
}
async function addApiEndpointSource(req, res, next) {
    try {
        const { name, method, url, headers, body, responseJsonPath, syncIntervalMinutes } = req.body;
        if (!url) {
            (0, apiResponse_1.sendError)(res, "API endpoint URL is required", 400);
            return;
        }
        const source = await KnowledgeSource_1.default.create({
            workspaceId: req.params.wId,
            chatbotId: req.params.cId,
            type: "api",
            name: name || "API Endpoint",
            apiConfig: {
                method: method || "GET",
                url,
                headers: headers || {},
                body: body || undefined,
                responseJsonPath: responseJsonPath || undefined,
                syncIntervalMinutes: syncIntervalMinutes || 60,
            },
            status: "pending",
        });
        (0, apiFetch_service_1.fetchApiEndpoint)(source._id.toString()).catch(() => { });
        (0, apiResponse_1.sendSuccess)(res, source, 201);
    }
    catch (error) {
        next(error);
    }
}
async function getKnowledgeSource(req, res, next) {
    try {
        const source = await KnowledgeSource_1.default.findOne({ _id: req.params.sId, workspaceId: req.params.wId });
        if (!source) {
            (0, apiResponse_1.sendError)(res, "Knowledge source not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, source);
    }
    catch (error) {
        next(error);
    }
}
async function updateKnowledgeSource(req, res, next) {
    try {
        const source = await KnowledgeSource_1.default.findOneAndUpdate({ _id: req.params.sId, workspaceId: req.params.wId }, req.validatedBody, { new: true });
        if (!source) {
            (0, apiResponse_1.sendError)(res, "Knowledge source not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, source);
    }
    catch (error) {
        next(error);
    }
}
async function deleteKnowledgeSource(req, res, next) {
    try {
        await Promise.all([
            KnowledgeSource_1.default.deleteOne({ _id: req.params.sId, workspaceId: req.params.wId }),
            KnowledgeChunk_1.default.deleteMany({ sourceId: req.params.sId }),
        ]);
        (0, apiResponse_1.sendSuccess)(res, { message: "Knowledge source deleted" });
    }
    catch (error) {
        next(error);
    }
}
async function syncKnowledgeSource(req, res, next) {
    try {
        const source = await KnowledgeSource_1.default.findOne({ _id: req.params.sId, workspaceId: req.params.wId });
        if (!source) {
            (0, apiResponse_1.sendError)(res, "Knowledge source not found", 404);
            return;
        }
        switch (source.type) {
            case "website":
                if (source.url) {
                    const settings = source.crawlSettings || { maxDepth: 2, includePaths: [], excludePaths: [] };
                    (0, crawler_service_1.crawlWebsite)(source._id.toString(), source.url, settings).catch(() => { });
                }
                break;
            case "notion":
                (0, notion_service_1.fetchNotionPages)(source._id.toString()).catch(() => { });
                break;
            case "googleDoc":
                (0, googleDocs_service_1.fetchGoogleDoc)(source._id.toString()).catch(() => { });
                break;
            case "api":
                (0, apiFetch_service_1.fetchApiEndpoint)(source._id.toString()).catch(() => { });
                break;
            default:
                (0, apiResponse_1.sendError)(res, "Sync not supported for this source type", 400);
                return;
        }
        (0, apiResponse_1.sendSuccess)(res, { message: "Sync started" });
    }
    catch (error) {
        next(error);
    }
}
async function testKnowledge(req, res, next) {
    try {
        const { query } = req.body;
        if (!query || typeof query !== "string" || !query.trim()) {
            (0, apiResponse_1.sendError)(res, "Query is required", 400);
            return;
        }
        const chatbot = await Chatbot_1.default.findById(req.params.cId)
            .select("behavior name")
            .lean();
        if (!chatbot) {
            (0, apiResponse_1.sendError)(res, "Chatbot not found", 404);
            return;
        }
        const chunksWithMeta = await KnowledgeChunk_1.default.find({
            chatbotId: req.params.cId,
            $text: { $search: query },
        }, {
            score: { $meta: "textScore" },
            content: 1,
            pageTitle: 1,
            pageUrl: 1,
            tokenCount: 1,
            sourceId: 1,
        })
            .sort({ score: { $meta: "textScore" } })
            .limit(8)
            .lean();
        const sourcesMap = new Map();
        if (chunksWithMeta.length > 0) {
            const sourceIds = [...new Set(chunksWithMeta.map((c) => c.sourceId.toString()))];
            const sources = await KnowledgeSource_1.default.find({ _id: { $in: sourceIds } })
                .select("name type url")
                .lean();
            for (const s of sources) {
                sourcesMap.set(s._id.toString(), s.name || s.url || "Unknown Source");
            }
        }
        const knowledgeResult = await (0, rag_service_1.retrieveRelevantChunks)(req.params.cId, query, 1500);
        let aiAnswer = "";
        const sourcesUsed = [];
        if (knowledgeResult.context) {
            const behavior = chatbot.behavior || {};
            const timeStr = new Date().toLocaleDateString("en-US", { dateStyle: "full" });
            const systemPrompt = (0, promptBuilder_service_1.buildSystemPrompt)({ ...behavior, botName: chatbot.name }, knowledgeResult.context, timeStr, true);
            const aiResult = await (0, aiRouter_service_1.chatWithAI)({
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: query },
                ],
                modelId: behavior.aiModel || "groq",
                workspaceId: req.workspace?._id?.toString() || "test",
                temperature: behavior.temperature ?? 0.7,
                maxTokens: behavior.maxResponseTokens ?? 500,
            });
            aiAnswer = aiResult.content;
            const uniqueSources = new Map();
            for (const chunk of chunksWithMeta) {
                const sid = chunk.sourceId.toString();
                const sName = sourcesMap.get(sid) || `Source`;
                if (!uniqueSources.has(sName) || (uniqueSources.get(sName)?.score ?? 0) < (chunk.score ?? 0)) {
                    uniqueSources.set(sName, {
                        name: sName,
                        score: Math.min(Math.round((chunk.score ?? 0.5) * 100), 100),
                    });
                }
            }
            sourcesUsed.push(...uniqueSources.values());
        }
        else {
            aiAnswer = "No relevant knowledge found for your query. Try rephrasing or adding more knowledge sources.";
        }
        (0, apiResponse_1.sendSuccess)(res, {
            query,
            answer: aiAnswer,
            sourcesUsed,
            chunksFound: chunksWithMeta.length,
        });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=knowledge.controller.js.map