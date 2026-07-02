import axios from "axios";
import KnowledgeSource from "../../models/KnowledgeSource";
import KnowledgeChunk from "../../models/KnowledgeChunk";

export async function fetchGoogleDoc(
  sourceId: string,
): Promise<void> {
  const source = await KnowledgeSource.findById(sourceId);
  if (!source || source.type !== "googleDoc") return;

  const docId = source.googleDocConfig?.docId;
  if (!docId) {
    await source.updateOne({ status: "error", errorMessage: "No Google Doc ID configured" });
    return;
  }

  await source.updateOne({ status: "processing" });

  try {
    let content: string;
    let docTitle = "Untitled";

    if (source.googleDocConfig?.accessToken) {
      const docRes = await fetchWithOAuth(docId, source.googleDocConfig.accessToken);
      content = docRes.content;
      docTitle = docRes.title;
    } else {
      const docRes = await fetchPublicDoc(docId);
      content = docRes.content;
      docTitle = docRes.title;
    }

    await KnowledgeChunk.deleteMany({ sourceId });

    const tokens = Math.ceil(content.length / 4);
    const chunkContent = `[${docTitle}]\n${content}`;
    await KnowledgeChunk.create({
      sourceId,
      workspaceId: source.workspaceId,
      chatbotId: source.chatbotId,
      content: chunkContent,
      pageUrl: `https://docs.google.com/document/d/${docId}/edit`,
      pageTitle: docTitle,
      chunkIndex: 0,
      keywords: extractKeywordsSimple(content),
      tokenCount: tokens,
    });

    await source.updateOne({
      status: "active",
      chunksCount: 1,
      tokenCount: tokens,
      pagesIndexed: 1,
      sizeBytes: Buffer.byteLength(content, "utf-8"),
      lastSyncedAt: new Date(),
    });
  } catch (err: any) {
    await source.updateOne({
      status: "error",
      errorMessage: err.message || "Failed to fetch Google Doc",
    });
  }
}

async function fetchWithOAuth(docId: string, accessToken: string) {
  const res = await axios.get(
    `https://docs.googleapis.com/v1/documents/${docId}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      timeout: 20_000,
    }
  );

  const doc = res.data;
  const title = doc.title || "Untitled";
  const content = parseGoogleDocContent(doc.body?.content || []);

  return { title, content };
}

async function fetchPublicDoc(docId: string) {
  const exportUrl = `https://docs.google.com/document/d/${docId}/export?format=txt`;
  const res = await axios.get(exportUrl, { timeout: 20_000 });

  const text = res.data || "";
  const lines = text.split("\n");
  const title = lines[0]?.trim() || "Untitled";

  return { title, content: text.trim() };
}

function parseGoogleDocContent(elements: any[]): string {
  let text = "";
  for (const el of elements) {
    if (!el.paragraph) continue;
    const para = el.paragraph;
    const paraText = (para.elements || [])
      .map((e: any) => e.textRun?.content || "")
      .join("");

    if (para.paragraphStyle?.namedStyleType?.includes("HEADING_1")) {
      text += `# ${paraText}\n\n`;
    } else if (para.paragraphStyle?.namedStyleType?.includes("HEADING_2")) {
      text += `## ${paraText}\n\n`;
    } else if (para.paragraphStyle?.namedStyleType?.includes("HEADING_3")) {
      text += `### ${paraText}\n\n`;
    } else if (para.bullet) {
      text += `- ${paraText}\n`;
    } else {
      text += `${paraText}\n\n`;
    }
  }
  return text.trim();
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
