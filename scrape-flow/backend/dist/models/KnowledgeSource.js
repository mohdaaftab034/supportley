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
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const knowledgeSourceSchema = new mongoose_1.Schema({
    workspaceId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Workspace", required: true },
    chatbotId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Chatbot", required: true, index: true },
    type: {
        type: String,
        enum: ["website", "pdf", "docx", "txt", "csv", "md", "article", "api", "notion", "googleDoc"],
        required: true,
    },
    name: { type: String, required: true, trim: true },
    url: { type: String },
    crawlSettings: {
        maxDepth: { type: Number, default: 2 },
        includePaths: [{ type: String }],
        excludePaths: [{ type: String }],
        autoSyncInterval: { type: Number, default: 0 },
        respectRobots: { type: Boolean, default: true },
    },
    notionConfig: {
        integrationToken: { type: String },
        pageIds: [{ type: String }],
        databaseId: { type: String },
    },
    googleDocConfig: {
        docId: { type: String },
        accessToken: { type: String },
    },
    apiConfig: {
        method: { type: String, enum: ["GET", "POST"], default: "GET" },
        url: { type: String },
        headers: { type: mongoose_1.Schema.Types.Mixed },
        body: { type: String },
        responseJsonPath: { type: String },
        syncIntervalMinutes: { type: Number, default: 60 },
    },
    status: {
        type: String,
        enum: ["pending", "processing", "active", "error", "draft"],
        default: "draft",
    },
    errorMessage: { type: String },
    chunksCount: { type: Number, default: 0 },
    tokenCount: { type: Number, default: 0 },
    sizeBytes: { type: Number, default: 0 },
    pagesIndexed: { type: Number, default: 0 },
    lastSyncedAt: { type: Date },
    nextSyncAt: { type: Date },
    articleContent: { type: String },
    articleTitle: { type: String },
    storagePath: { type: String },
}, { timestamps: true });
knowledgeSourceSchema.index({ chatbotId: 1, status: 1 });
exports.default = mongoose_1.default.model("KnowledgeSource", knowledgeSourceSchema);
//# sourceMappingURL=KnowledgeSource.js.map