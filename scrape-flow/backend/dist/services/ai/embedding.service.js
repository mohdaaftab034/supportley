"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chunkText = chunkText;
exports.extractKeywords = extractKeywords;
const STOP_WORDS = new Set([
    "the", "a", "an", "is", "are", "was", "were", "be", "been",
    "have", "has", "had", "do", "does", "did", "will", "would",
    "could", "should", "may", "might", "shall", "can", "to", "of",
    "in", "on", "at", "for", "with", "by", "from", "it", "its",
    "this", "that", "these", "those", "and", "or", "but", "not",
]);
function chunkText(text, maxChunkTokens = 800) {
    const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [text];
    const chunks = [];
    let current = "";
    for (const sentence of sentences) {
        const combined = current + sentence;
        if (Math.ceil(combined.length / 4) > maxChunkTokens && current) {
            chunks.push(current.trim());
            current = sentence;
        }
        else {
            current = combined;
        }
    }
    if (current.trim())
        chunks.push(current.trim());
    return chunks;
}
function extractKeywords(text) {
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
//# sourceMappingURL=embedding.service.js.map