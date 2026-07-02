"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchNotionPages = fetchNotionPages;
const axios_1 = __importDefault(require("axios"));
const KnowledgeSource_1 = __importDefault(require("../../models/KnowledgeSource"));
const KnowledgeChunk_1 = __importDefault(require("../../models/KnowledgeChunk"));
async function fetchNotionPages(sourceId) {
    const source = await KnowledgeSource_1.default.findById(sourceId);
    if (!source || source.type !== "notion")
        return;
    const token = source.notionConfig?.integrationToken;
    if (!token) {
        await source.updateOne({ status: "error", errorMessage: "No Notion integration token configured" });
        return;
    }
    await source.updateOne({ status: "processing" });
    const pageIds = source.notionConfig?.pageIds ?? [];
    if (pageIds.length === 0 && !source.notionConfig?.databaseId) {
        await source.updateOne({ status: "error", errorMessage: "No page IDs or database ID configured" });
        return;
    }
    try {
        let allContent = [];
        if (source.notionConfig?.databaseId) {
            const pages = await queryNotionDatabase(token, source.notionConfig.databaseId);
            allContent.push(...pages);
        }
        for (const pageId of pageIds) {
            const pageContent = await fetchNotionPage(token, pageId);
            if (pageContent)
                allContent.push(pageContent);
        }
        await KnowledgeChunk_1.default.deleteMany({ sourceId });
        let totalTokens = 0;
        for (const page of allContent) {
            const tokens = Math.ceil(page.content.length / 4);
            const chunkContent = `[${page.pageTitle}]\n${page.content}`;
            await KnowledgeChunk_1.default.create({
                sourceId,
                workspaceId: source.workspaceId,
                chatbotId: source.chatbotId,
                content: chunkContent,
                pageUrl: `https://notion.so/${page.pageId.replace(/-/g, "")}`,
                pageTitle: page.pageTitle,
                chunkIndex: 0,
                keywords: extractKeywordsSimple(page.content),
                tokenCount: tokens,
            });
            totalTokens += tokens;
        }
        await source.updateOne({
            status: "active",
            chunksCount: allContent.length,
            tokenCount: totalTokens,
            pagesIndexed: allContent.length,
            lastSyncedAt: new Date(),
        });
    }
    catch (err) {
        await source.updateOne({
            status: "error",
            errorMessage: err.message || "Failed to fetch Notion pages",
        });
    }
}
async function queryNotionDatabase(token, databaseId) {
    const results = [];
    let cursor;
    do {
        const body = { page_size: 100 };
        if (cursor)
            body.start_cursor = cursor;
        const res = await axios_1.default.post(`https://api.notion.com/v1/databases/${databaseId}/query`, body, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Notion-Version": "2022-06-28",
                "Content-Type": "application/json",
            },
            timeout: 30_000,
        });
        for (const page of res.data.results || []) {
            const pageContent = await fetchNotionPage(token, page.id);
            if (pageContent)
                results.push(pageContent);
        }
        cursor = res.data.next_cursor;
    } while (cursor);
    return results;
}
async function fetchNotionPage(token, pageId) {
    try {
        const pageRes = await axios_1.default.get(`https://api.notion.com/v1/pages/${pageId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Notion-Version": "2022-06-28",
            },
            timeout: 15_000,
        });
        const title = extractPageTitle(pageRes.data);
        const blocksRes = await axios_1.default.get(`https://api.notion.com/v1/blocks/${pageId}/children?page_size=100`, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Notion-Version": "2022-06-28",
            },
            timeout: 15_000,
        });
        const content = blocksToText(blocksRes.data.results || []);
        return { pageId, pageTitle: title, content };
    }
    catch {
        return null;
    }
}
function extractPageTitle(page) {
    const titleProp = Object.values(page.properties || {}).find((p) => p.type === "title");
    if (titleProp?.title) {
        return titleProp.title.map((t) => t.plain_text).join("") || "Untitled";
    }
    return "Untitled";
}
function blocksToText(blocks) {
    let text = "";
    for (const block of blocks) {
        const type = block.type;
        const content = block[type];
        if (!content)
            continue;
        let blockText = "";
        if (content.rich_text) {
            blockText = content.rich_text.map((r) => r.plain_text).join("");
        }
        if (type === "heading_1")
            text += `# ${blockText}\n\n`;
        else if (type === "heading_2")
            text += `## ${blockText}\n\n`;
        else if (type === "heading_3")
            text += `### ${blockText}\n\n`;
        else if (type === "bulleted_list_item")
            text += `- ${blockText}\n`;
        else if (type === "numbered_list_item")
            text += `1. ${blockText}\n`;
        else if (type === "code")
            text += `\`\`\`\n${blockText}\n\`\`\`\n\n`;
        else if (type === "quote")
            text += `> ${blockText}\n\n`;
        else if (type === "divider")
            text += `---\n\n`;
        else if (type === "to_do") {
            const checked = content.checked ? "[x]" : "[ ]";
            text += `${checked} ${blockText}\n`;
        }
        else if (type === "callout")
            text += `📌 ${blockText}\n\n`;
        else if (type === "image")
            text += `[Image: ${blockText || "no caption"}]\n\n`;
        else
            text += `${blockText}\n\n`;
    }
    return text.trim();
}
function extractKeywordsSimple(text) {
    const words = text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, "")
        .split(/\s+/)
        .filter((w) => w.length > 3 && !STOP_WORDS.has(w));
    const frequency = {};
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
//# sourceMappingURL=notion.service.js.map