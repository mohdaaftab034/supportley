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
const conversationSchema = new mongoose_1.Schema({
    workspaceId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Workspace", required: true },
    chatbotId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Chatbot", required: true },
    contactId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Contact", required: true },
    assignedTo: { type: mongoose_1.Schema.Types.ObjectId, ref: "User" },
    status: {
        type: String,
        enum: ["open", "resolved", "pending", "spam"],
        default: "open",
        index: true,
    },
    priority: {
        type: String,
        enum: ["urgent", "high", "medium", "low"],
        default: "medium",
    },
    tags: [{ type: String }],
    source: { type: String, enum: ["widget", "api"], default: "widget" },
    isRead: { type: Boolean, default: false },
    autoReplyEnabled: { type: Boolean, default: true },
    aiSummary: { type: String },
    lastAIConfidence: { type: Number },
    wasEscalated: { type: Boolean, default: false },
    escalatedAt: { type: Date },
    csatScore: { type: Number, min: 1, max: 5 },
    csatSubmittedAt: { type: Date },
    messageCount: { type: Number, default: 0 },
    firstResponseAt: { type: Date },
    resolvedAt: { type: Date },
    sessionData: {
        userAgent: { type: String },
        ipCountry: { type: String },
        pageUrl: { type: String },
        referrer: { type: String },
    },
    lastMessage: { type: String, default: "" },
    lastMessageAt: { type: Date, default: Date.now },
}, { timestamps: true });
conversationSchema.index({ workspaceId: 1, status: 1, lastMessageAt: -1 });
conversationSchema.index({ workspaceId: 1, createdAt: -1 });
conversationSchema.index({ contactId: 1 });
conversationSchema.index({ workspaceId: 1, assignedTo: 1 });
conversationSchema.index({ chatbotId: 1 });
exports.default = mongoose_1.default.model("Conversation", conversationSchema);
//# sourceMappingURL=Conversation.js.map