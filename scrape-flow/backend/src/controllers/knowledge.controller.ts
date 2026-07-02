import { Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import KnowledgeSource from "../models/KnowledgeSource";
import KnowledgeChunk from "../models/KnowledgeChunk";
import Chatbot from "../models/Chatbot";
import { sendSuccess, sendError } from "../utils/apiResponse";
import { crawlWebsite } from "../services/knowledge/crawler.service";
import { indexContent } from "../services/knowledge/indexer.service";
import { parseTextFile, parseCsvFile, parseMarkdownFile, parsePdfFile, parseDocxFile } from "../services/knowledge/parser.service";
import { fetchNotionPages } from "../services/knowledge/notion.service";
import { fetchGoogleDoc } from "../services/knowledge/googleDocs.service";
import { fetchApiEndpoint } from "../services/knowledge/apiFetch.service";
import { retrieveRelevantChunks } from "../services/ai/rag.service";
import { chatWithAI } from "../services/ai/aiRouter.service";
import { buildSystemPrompt } from "../services/ai/promptBuilder.service";
import { AuthRequest } from "../types";

export async function getKnowledgeSources(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const sources = await KnowledgeSource.find({ chatbotId: req.params.cId, workspaceId: req.params.wId }).sort({ createdAt: -1 });
    sendSuccess(res, sources);
  } catch (error) {
    next(error);
  }
}

export async function addUrlSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, url, crawlSettings } = req.validatedBody;
    const source = await KnowledgeSource.create({
      workspaceId: req.params.wId,
      chatbotId: req.params.cId,
      type: "website",
      name,
      url,
      crawlSettings,
      status: "pending",
    });

    crawlWebsite(source._id.toString(), url, crawlSettings).catch(() => {});

    sendSuccess(res, source, 201);
  } catch (error) {
    next(error);
  }
}

export async function uploadFile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const file = req.file;
    if (!file) {
      sendError(res, "No file uploaded", 400);
      return;
    }

    const ext = path.extname(file.originalname).toLowerCase();
    let fileType: string;
    if (ext === ".pdf") fileType = "pdf";
    else if (ext === ".docx") fileType = "docx";
    else if (ext === ".csv") fileType = "csv";
    else if (ext === ".md") fileType = "md";
    else fileType = "txt";

    const source = await KnowledgeSource.create({
      workspaceId: req.params.wId,
      chatbotId: req.params.cId,
      type: fileType,
      name: file.originalname,
      storagePath: (file as any).path || file.path,
      sizeBytes: file.size,
      status: "processing",
    });

    if (file.buffer) {
      let parsed: { title: string; content: string };

      if (fileType === "pdf") {
        parsed = await parsePdfFile(file.buffer, file.originalname);
      } else if (fileType === "docx") {
        parsed = await parseDocxFile(file.buffer, file.originalname);
      } else {
        const content = file.buffer.toString("utf-8");
        if (fileType === "csv") {
          parsed = parseCsvFile(content, file.originalname);
        } else if (fileType === "md") {
          parsed = parseMarkdownFile(content, file.originalname);
        } else {
          parsed = parseTextFile(content, file.originalname);
        }
      }

      await indexContent({
        sourceId: source._id.toString(),
        workspaceId: req.params.wId as string,
        chatbotId: req.params.cId as string,
        content: parsed.content,
        pageTitle: parsed.title,
      });
    }

    sendSuccess(res, source, 201);
  } catch (error) {
    next(error);
  }
}

export async function addArticle(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { title, content } = req.validatedBody;
    const source = await KnowledgeSource.create({
      workspaceId: req.params.wId,
      chatbotId: req.params.cId,
      type: "article",
      name: title,
      articleTitle: title,
      articleContent: content,
      status: "processing",
    });

    await indexContent({
      sourceId: source._id.toString(),
      workspaceId: req.params.wId as string,
      chatbotId: req.params.cId as string,
      content,
      pageTitle: title,
    });

    sendSuccess(res, source, 201);
  } catch (error) {
    next(error);
  }
}

export async function addNotionSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, integrationToken, pageIds, databaseId } = req.body;
    if (!integrationToken) {
      sendError(res, "Notion integration token is required", 400);
      return;
    }

    const source = await KnowledgeSource.create({
      workspaceId: req.params.wId,
      chatbotId: req.params.cId,
      type: "notion",
      name: name || "Notion Import",
      notionConfig: { integrationToken, pageIds: pageIds || [], databaseId },
      status: "pending",
    });

    fetchNotionPages(source._id.toString()).catch(() => {});

    sendSuccess(res, source, 201);
  } catch (error) {
    next(error);
  }
}

export async function addGoogleDocSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, docId, accessToken } = req.body;
    if (!docId) {
      sendError(res, "Google Doc ID is required", 400);
      return;
    }

    const source = await KnowledgeSource.create({
      workspaceId: req.params.wId,
      chatbotId: req.params.cId,
      type: "googleDoc",
      name: name || "Google Doc Import",
      googleDocConfig: { docId, accessToken },
      status: "pending",
    });

    fetchGoogleDoc(source._id.toString()).catch(() => {});

    sendSuccess(res, source, 201);
  } catch (error) {
    next(error);
  }
}

export async function addApiEndpointSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, method, url, headers, body, responseJsonPath, syncIntervalMinutes } = req.body;
    if (!url) {
      sendError(res, "API endpoint URL is required", 400);
      return;
    }

    const source = await KnowledgeSource.create({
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

    fetchApiEndpoint(source._id.toString()).catch(() => {});

    sendSuccess(res, source, 201);
  } catch (error) {
    next(error);
  }
}

export async function getKnowledgeSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const source = await KnowledgeSource.findOne({ _id: req.params.sId, workspaceId: req.params.wId });
    if (!source) {
      sendError(res, "Knowledge source not found", 404);
      return;
    }
    sendSuccess(res, source);
  } catch (error) {
    next(error);
  }
}

export async function updateKnowledgeSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const source = await KnowledgeSource.findOneAndUpdate(
      { _id: req.params.sId, workspaceId: req.params.wId },
      req.validatedBody,
      { new: true }
    );
    if (!source) {
      sendError(res, "Knowledge source not found", 404);
      return;
    }
    sendSuccess(res, source);
  } catch (error) {
    next(error);
  }
}

export async function deleteKnowledgeSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await Promise.all([
      KnowledgeSource.deleteOne({ _id: req.params.sId, workspaceId: req.params.wId }),
      KnowledgeChunk.deleteMany({ sourceId: req.params.sId }),
    ]);
    sendSuccess(res, { message: "Knowledge source deleted" });
  } catch (error) {
    next(error);
  }
}

export async function syncKnowledgeSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const source = await KnowledgeSource.findOne({ _id: req.params.sId, workspaceId: req.params.wId });
    if (!source) {
      sendError(res, "Knowledge source not found", 404);
      return;
    }

    switch (source.type) {
      case "website":
        if (source.url) {
          const settings = source.crawlSettings || { maxDepth: 2, includePaths: [], excludePaths: [] };
          crawlWebsite(source._id.toString(), source.url, settings).catch(() => {});
        }
        break;
      case "notion":
        fetchNotionPages(source._id.toString()).catch(() => {});
        break;
      case "googleDoc":
        fetchGoogleDoc(source._id.toString()).catch(() => {});
        break;
      case "api":
        fetchApiEndpoint(source._id.toString()).catch(() => {});
        break;
      default:
        sendError(res, "Sync not supported for this source type", 400);
        return;
    }

    sendSuccess(res, { message: "Sync started" });
  } catch (error) {
    next(error);
  }
}

export async function testKnowledge(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { query } = req.body;
    if (!query || typeof query !== "string" || !query.trim()) {
      sendError(res, "Query is required", 400);
      return;
    }

    const chatbot = await Chatbot.findById(req.params.cId)
      .select("behavior name")
      .lean();

    if (!chatbot) {
      sendError(res, "Chatbot not found", 404);
      return;
    }

    const chunksWithMeta = await KnowledgeChunk.find(
      {
        chatbotId: req.params.cId,
        $text: { $search: query },
      },
      {
        score: { $meta: "textScore" },
        content: 1,
        pageTitle: 1,
        pageUrl: 1,
        tokenCount: 1,
        sourceId: 1,
      }
    )
      .sort({ score: { $meta: "textScore" } })
      .limit(8)
      .lean();

    const sourcesMap = new Map<string, string>();
    if (chunksWithMeta.length > 0) {
      const sourceIds = [...new Set(chunksWithMeta.map((c) => c.sourceId.toString()))];
      const sources = await KnowledgeSource.find({ _id: { $in: sourceIds } })
        .select("name type url")
        .lean();
      for (const s of sources) {
        sourcesMap.set(s._id.toString(), s.name || s.url || "Unknown Source");
      }
    }

    const knowledgeResult = await retrieveRelevantChunks(
      req.params.cId as string,
      query,
      1500
    );

    let aiAnswer = "";
    const sourcesUsed: Array<{ name: string; score: number }> = [];

    if (knowledgeResult.context) {
      const behavior = chatbot.behavior || {};
      const timeStr = new Date().toLocaleDateString("en-US", { dateStyle: "full" });

      const systemPrompt = buildSystemPrompt(
        { ...behavior, botName: chatbot.name },
        knowledgeResult.context,
        timeStr,
        true
      );

      const aiResult = await chatWithAI({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: query },
        ],
        modelId: behavior.aiModel || "groq",
        workspaceId: (req as any).workspace?._id?.toString() || "test",
        temperature: behavior.temperature ?? 0.7,
        maxTokens: behavior.maxResponseTokens ?? 500,
      });

      aiAnswer = aiResult.content;

      const uniqueSources = new Map<string, { name: string; score: number }>();
      for (const chunk of chunksWithMeta) {
        const sid = chunk.sourceId.toString();
        const sName = sourcesMap.get(sid) || `Source`;
        if (!uniqueSources.has(sName) || (uniqueSources.get(sName)?.score ?? 0) < ((chunk as any).score ?? 0)) {
          uniqueSources.set(sName, {
            name: sName,
            score: Math.min(Math.round(((chunk as any).score ?? 0.5) * 100), 100),
          });
        }
      }
      sourcesUsed.push(...uniqueSources.values());
    } else {
      aiAnswer = "No relevant knowledge found for your query. Try rephrasing or adding more knowledge sources.";
    }

    sendSuccess(res, {
      query,
      answer: aiAnswer,
      sourcesUsed,
      chunksFound: chunksWithMeta.length,
    });
  } catch (error) {
    next(error);
  }
}
