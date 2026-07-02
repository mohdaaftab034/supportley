"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildConversationHistory = buildConversationHistory;
const Message_1 = __importDefault(require("../../models/Message"));
async function buildConversationHistory(conversationId, contextMemory = 6, maxTokenBudget = 400) {
    const messages = await Message_1.default.find({
        conversationId,
        isPrivateNote: false,
        type: "text",
        sender: { $in: ["user", "bot", "agent"] },
    })
        .sort({ createdAt: -1 })
        .limit(contextMemory)
        .select("content sender createdAt")
        .lean();
    messages.reverse();
    const history = [];
    let totalTokens = 0;
    for (const msg of messages) {
        const tokens = Math.ceil(msg.content.length / 4);
        if (totalTokens + tokens > maxTokenBudget)
            break;
        history.push({
            role: msg.sender === "user" ? "user" : "assistant",
            content: msg.content.slice(0, 500),
        });
        totalTokens += tokens;
    }
    return history;
}
//# sourceMappingURL=historyBuilder.service.js.map