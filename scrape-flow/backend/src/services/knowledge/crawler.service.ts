import * as cheerio from "cheerio";
import axios from "axios";
import KnowledgeSource from "../../models/KnowledgeSource";
import KnowledgeChunk from "../../models/KnowledgeChunk";
import { chunkText, extractKeywords } from "../ai/embedding.service";

interface CrawlSettings {
  maxDepth: number;
  includePaths: string[];
  excludePaths: string[];
}

export async function crawlWebsite(
  sourceId: string,
  startUrl: string,
  settings: CrawlSettings
): Promise<void> {
  const source = await KnowledgeSource.findById(sourceId);
  if (!source) return;

  await source.updateOne({ status: "processing" });

  const visited = new Set<string>();
  const queue: { url: string; depth: number }[] = [
    { url: startUrl, depth: 0 },
  ];
  let pagesIndexed = 0;
  let totalTokens = 0;

  while (queue.length > 0 && pagesIndexed < 200) {
    const item = queue.shift();
    if (!item) continue;
    const { url, depth } = item;

    if (visited.has(url) || depth > settings.maxDepth) continue;

    try {
      const urlPath = new URL(url).pathname;
      if (settings.excludePaths.some((p) => urlPath.startsWith(p))) continue;
      if (
        settings.includePaths.length > 0 &&
        !settings.includePaths.some((p) => urlPath.startsWith(p))
      )
        continue;
    } catch {
      continue;
    }

    visited.add(url);

    try {
      const response = await axios.get(url, { timeout: 10_000 });
      const $ = cheerio.load(response.data);

      $("nav, footer, header, script, style, .sidebar, .nav, #nav").remove();

      const title =
        $("title").text().trim() || $("h1").first().text().trim();
      const text = $("main, article, .content, body")
        .first()
        .text()
        .replace(/\s+/g, " ")
        .trim();

      if (text.length > 100) {
        const chunks = chunkText(text, 800);
        for (let i = 0; i < chunks.length; i++) {
          const keywords = extractKeywords(chunks[i]);
          await KnowledgeChunk.create({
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
          if (!href) return;
          try {
            const absUrl = new URL(href, startUrl).href;
            if (absUrl.startsWith(new URL(startUrl).origin)) {
              queue.push({ url: absUrl, depth: depth + 1 });
            }
          } catch {
            // Skip invalid URLs
          }
        });
      }
    } catch {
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
