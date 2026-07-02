import KnowledgeSource from "../../models/KnowledgeSource";
import KnowledgeChunk from "../../models/KnowledgeChunk";
import { chunkText, extractKeywords } from "../ai/embedding.service";

interface IndexOptions {
  sourceId: string;
  workspaceId: string;
  chatbotId: string;
  content: string;
  pageUrl?: string;
  pageTitle?: string;
}

export async function indexContent(options: IndexOptions): Promise<void> {
  const { sourceId, workspaceId, chatbotId, content, pageUrl, pageTitle } = options;

  await KnowledgeChunk.deleteMany({ sourceId });

  const chunks = chunkText(content, 800);
  let totalTokens = 0;

  for (let i = 0; i < chunks.length; i++) {
    const keywords = extractKeywords(chunks[i]);
    const tokenCount = Math.ceil(chunks[i].length / 4);

    await KnowledgeChunk.create({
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

  await KnowledgeSource.findByIdAndUpdate(sourceId, {
    status: "active",
    chunksCount: chunks.length,
    tokenCount: totalTokens,
    sizeBytes: Buffer.byteLength(content, "utf-8"),
    lastSyncedAt: new Date(),
  });
}
