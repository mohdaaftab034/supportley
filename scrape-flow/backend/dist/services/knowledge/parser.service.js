"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseTextFile = parseTextFile;
exports.parsePdfFile = parsePdfFile;
exports.parseDocxFile = parseDocxFile;
exports.parseCsvFile = parseCsvFile;
exports.parseMarkdownFile = parseMarkdownFile;
exports.extractMetadata = extractMetadata;
const pdf_parse_1 = require("pdf-parse");
const mammoth_1 = __importDefault(require("mammoth"));
function parseTextFile(content, filename) {
    return {
        title: filename.replace(/\.[^/.]+$/, ""),
        content: content.trim(),
    };
}
async function parsePdfFile(buffer, filename) {
    const pdf = new pdf_parse_1.PDFParse({ data: buffer });
    const [textResult, infoResult] = await Promise.all([pdf.getText(), pdf.getInfo()]);
    pdf.destroy();
    return {
        title: infoResult.info?.Title || filename.replace(/\.[^/.]+$/, ""),
        content: textResult.text.trim(),
        pages: textResult.total || infoResult.total,
    };
}
async function parseDocxFile(buffer, filename) {
    const result = await mammoth_1.default.extractRawText({ buffer });
    return {
        title: filename.replace(/\.[^/.]+$/, ""),
        content: result.value.trim(),
    };
}
function parseCsvFile(content, filename) {
    const lines = content.split("\n").filter(Boolean);
    if (lines.length === 0)
        return { title: filename.replace(/\.[^/.]+$/, ""), content: "" };
    const table = [];
    const headers = lines[0].split(",").map((h) => h.trim());
    for (let i = 1; i < Math.min(lines.length, 500); i++) {
        const cells = lines[i].split(",").map((c) => c.trim());
        const row = [];
        for (let j = 0; j < headers.length && j < cells.length; j++) {
            row.push(`${headers[j]}: ${cells[j]}`);
        }
        table.push(`Row ${i}: ${row.join(" | ")}`);
    }
    const title = filename.replace(/\.[^/.]+$/, "");
    return {
        title,
        content: `[CSV: ${title}]\nHeaders: ${headers.join(", ")}\n\nEntries:\n${table.join("\n")}`,
        pages: lines.length - 1,
    };
}
function parseMarkdownFile(content, filename) {
    const lines = content.split("\n");
    const title = lines.find((l) => l.startsWith("# "))?.replace(/^#\s+/, "")?.trim()
        || filename.replace(/\.[^/.]+$/, "");
    return {
        title,
        content: content.trim(),
        pages: Math.ceil(content.length / 3000),
    };
}
function extractMetadata(content) {
    const words = content
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, "")
        .split(/\s+/)
        .filter((w) => w.length > 3 && !STOP_WORDS.has(w));
    const frequency = {};
    words.forEach((w) => {
        frequency[w] = (frequency[w] || 0) + 1;
    });
    return {
        keywords: Object.entries(frequency)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 20)
            .map(([word]) => word),
        tokenCount: Math.ceil(content.length / 4),
    };
}
const STOP_WORDS = new Set([
    "the", "this", "that", "with", "from", "have", "been", "were",
    "they", "their", "them", "when", "what", "which", "will", "would",
    "could", "should", "about", "into", "over", "after", "before",
    "between", "under", "more", "some", "such", "than", "then",
    "also", "just", "like", "make", "than", "very", "well",
]);
//# sourceMappingURL=parser.service.js.map