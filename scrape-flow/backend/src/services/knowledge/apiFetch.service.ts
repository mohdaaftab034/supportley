import axios from "axios";
import KnowledgeSource from "../../models/KnowledgeSource";
import KnowledgeChunk from "../../models/KnowledgeChunk";

export async function fetchApiEndpoint(
  sourceId: string,
): Promise<void> {
  const source = await KnowledgeSource.findById(sourceId);
  if (!source || source.type !== "api") return;

  const config = source.apiConfig;
  if (!config?.url) {
    await source.updateOne({ status: "error", errorMessage: "No API endpoint URL configured" });
    return;
  }

  await source.updateOne({ status: "processing" });

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(config.headers || {}),
    };

    const res = await axios({
      method: config.method || "GET",
      url: config.url,
      headers,
      data: config.body ? JSON.parse(config.body) : undefined,
      timeout: 30_000,
    });

    let data = res.data;

    if (config.responseJsonPath) {
      const parts = config.responseJsonPath.split(".");
      for (const part of parts) {
        if (data && typeof data === "object") {
          data = data[part];
        }
      }
    }

    let textContent = "";
    if (typeof data === "string") {
      textContent = data;
    } else if (Array.isArray(data)) {
      textContent = data
        .map((item: any, i: number) => `[Record ${i + 1}]\n${JSON.stringify(item, null, 2)}`)
        .join("\n\n");
    } else if (typeof data === "object") {
      textContent = JSON.stringify(data, null, 2);
    }

    if (!textContent || textContent.length < 10) {
      await source.updateOne({
        status: "error",
        errorMessage: "API returned empty or insufficient data",
      });
      return;
    }

    await KnowledgeChunk.deleteMany({ sourceId });

    const tokens = Math.ceil(textContent.length / 4);
    const chunkContent = `[${source.name} - API Response from ${config.url}]\n${textContent}`;

    await KnowledgeChunk.create({
      sourceId,
      workspaceId: source.workspaceId,
      chatbotId: source.chatbotId,
      content: chunkContent,
      pageUrl: config.url,
      pageTitle: source.name,
      chunkIndex: 0,
      keywords: extractKeywordsSimple(textContent),
      tokenCount: tokens,
    });

    const nextSync = config.syncIntervalMinutes > 0
      ? new Date(Date.now() + config.syncIntervalMinutes * 60_000)
      : undefined;

    await source.updateOne({
      status: "active",
      chunksCount: 1,
      tokenCount: tokens,
      pagesIndexed: 1,
      sizeBytes: Buffer.byteLength(textContent, "utf-8"),
      lastSyncedAt: new Date(),
      ...(nextSync ? { nextSyncAt: nextSync } : {}),
    });
  } catch (err: any) {
    await source.updateOne({
      status: "error",
      errorMessage: err.message || "Failed to fetch API endpoint",
    });
  }
}

function extractKeywordsSimple(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOP_WORDS.has(w));

  const frequency: Record<string, number> = {};
  words.forEach((w) => {
    frequency[w] = (frequency[w] || 0) + 1;
  });

  return Object.entries(frequency)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 20)
    .map(([word]) => word);
}

const STOP_WORDS = new Set([
  "the", "this", "that", "with", "from", "have", "been", "were",
  "they", "their", "them", "when", "what", "which", "will", "would",
  "could", "should", "about", "into", "over", "after", "before",
  "between", "under", "more", "some", "such", "than", "then",
  "also", "just", "like", "make", "than", "very", "well",
]);
