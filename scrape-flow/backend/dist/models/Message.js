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
const messageSchema = new mongoose_1.Schema({
    conversationId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Conversation", required: true },
    workspaceId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Workspace", required: true },
    content: { type: String, required: true },
    type: { type: String, enum: ["text", "image", "file", "system"], default: "text" },
    sender: { type: String, enum: ["user", "bot", "agent"], required: true },
    senderName: { type: String, required: true },
    senderAvatar: { type: String },
    senderId: { type: mongoose_1.Schema.Types.ObjectId },
    isPrivateNote: { type: Boolean, default: false },
    aiModel: { type: String },
    aiTokensUsed: { type: Number },
    aiConfidence: { type: Number },
    sourcesUsed: [{ type: String }],
    attachments: [
        {
            url: { type: String, required: true },
            name: { type: String, required: true },
            type: { type: String, required: true },
            size: { type: Number, required: true },
        },
    ],
    reactions: [
        {
            emoji: { type: String, required: true },
            userId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
        },
    ],
    status: { type: String, enum: ["sent", "delivered", "read"], default: "sent" },
}, { timestamps: { createdAt: true, updatedAt: false } });
messageSchema.index({ conversationId: 1, createdAt: 1 });
messageSchema.index({ workspaceId: 1, createdAt: -1 });
messageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2 * 365 * 24 * 60 * 60 });
exports.default = mongoose_1.default.model("Message", messageSchema);
//# sourceMappingURL=Message.js.map