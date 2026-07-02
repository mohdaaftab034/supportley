"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConversations = getConversations;
exports.getConversation = getConversation;
exports.updateStatus = updateStatus;
exports.toggleAutoReply = toggleAutoReply;
exports.assignConversation = assignConversation;
exports.addTags = addTags;
exports.removeTag = removeTag;
exports.getMessages = getMessages;
exports.sendMessage = sendMessage;
exports.snoozeConversation = snoozeConversation;
exports.exportTranscript = exportTranscript;
exports.sendCsat = sendCsat;
exports.deleteConversation = deleteConversation;
exports.aiSuggest = aiSuggest;
const Conversation_1 = __importDefault(require("../models/Conversation"));
const Message_1 = __importDefault(require("../models/Message"));
const apiResponse_1 = require("../utils/apiResponse");
const pagination_1 = require("../utils/pagination");
const groq_service_1 = require("../services/ai/groq.service");
const KnowledgeChunk_1 = __importDefault(require("../models/KnowledgeChunk"));
const socket_1 = require("../socket/socket");
async function getConversations(req, res, next) {
    try {
        const { page, limit, skip, sort } = (0, pagination_1.parsePagination)(req.query);
        const filter = { workspaceId: req.params.wId };
        if (req.query.status)
            filter.status = req.query.status;
        if (req.query.priority)
            filter.priority = req.query.priority;
        if (req.query.search) {
            filter.$or = [
                { lastMessage: { $regex: req.query.search, $options: "i" } },
            ];
        }
        const [conversations, total] = await Promise.all([
            Conversation_1.default.find(filter).sort(sort).skip(skip).limit(limit).populate("contactId", "name email avatar").populate("assignedTo", "name"),
            Conversation_1.default.countDocuments(filter),
        ]);
        (0, apiResponse_1.sendPaginated)(res, conversations, total, page, limit);
    }
    catch (error) {
        next(error);
    }
}
async function getConversation(req, res, next) {
    try {
        const conversation = await Conversation_1.default.findOne({ _id: req.params.id, workspaceId: req.params.wId })
            .populate("contactId")
            .populate("assignedTo", "name email avatar");
        if (!conversation) {
            (0, apiResponse_1.sendError)(res, "Conversation not found", 404);
            return;
        }
        await conversation.updateOne({ isRead: true });
        (0, apiResponse_1.sendSuccess)(res, conversation);
    }
    catch (error) {
        next(error);
    }
}
async function updateStatus(req, res, next) {
    try {
        const { status } = req.body;
        const update = { status };
        if (status === "resolved")
            update.resolvedAt = new Date();
        const conversation = await Conversation_1.default.findOneAndUpdate({ _id: req.params.id, workspaceId: req.params.wId }, update, { new: true });
        if (!conversation) {
            (0, apiResponse_1.sendError)(res, "Conversation not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, conversation);
    }
    catch (error) {
        next(error);
    }
}
async function toggleAutoReply(req, res, next) {
    try {
        const { autoReplyEnabled } = req.body;
        const conversation = await Conversation_1.default.findOneAndUpdate({ _id: req.params.id, workspaceId: req.params.wId }, { autoReplyEnabled }, { new: true });
        if (!conversation) {
            (0, apiResponse_1.sendError)(res, "Conversation not found", 404);
            return;
        }
        (0, socket_1.emitToWorkspace)(req.params.wId, "conversation:updated", {
            conversationId: conversation._id,
            changes: { autoReplyEnabled }
        });
        (0, apiResponse_1.sendSuccess)(res, conversation);
    }
    catch (error) {
        next(error);
    }
}
async function assignConversation(req, res, next) {
    try {
        const { assignedTo } = req.body;
        const conversation = await Conversation_1.default.findOneAndUpdate({ _id: req.params.id, workspaceId: req.params.wId }, { assignedTo }, { new: true });
        if (!conversation) {
            (0, apiResponse_1.sendError)(res, "Conversation not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, conversation);
    }
    catch (error) {
        next(error);
    }
}
async function addTags(req, res, next) {
    try {
        const { tags } = req.body;
        const conversation = await Conversation_1.default.findOneAndUpdate({ _id: req.params.id, workspaceId: req.params.wId }, { $addToSet: { tags: { $each: tags } } }, { new: true });
        if (!conversation) {
            (0, apiResponse_1.sendError)(res, "Conversation not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, conversation);
    }
    catch (error) {
        next(error);
    }
}
async function removeTag(req, res, next) {
    try {
        const conversation = await Conversation_1.default.findOneAndUpdate({ _id: req.params.id, workspaceId: req.params.wId }, { $pull: { tags: req.params.tag } }, { new: true });
        if (!conversation) {
            (0, apiResponse_1.sendError)(res, "Conversation not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, conversation);
    }
    catch (error) {
        next(error);
    }
}
async function getMessages(req, res, next) {
    try {
        const { page, limit, skip } = (0, pagination_1.parsePagination)(req.query);
        const filter = { conversationId: req.params.id, workspaceId: req.params.wId };
        const [messages, total] = await Promise.all([
            Message_1.default.find(filter).sort({ createdAt: 1 }).skip(skip).limit(limit),
            Message_1.default.countDocuments(filter),
        ]);
        (0, apiResponse_1.sendPaginated)(res, messages, total, page, limit);
    }
    catch (error) {
        next(error);
    }
}
async function sendMessage(req, res, next) {
    try {
        const { content, type = "text", isPrivateNote = false } = req.validatedBody;
        const message = await Message_1.default.create({
            conversationId: req.params.id,
            workspaceId: req.params.wId,
            content,
            type,
            sender: "agent",
            senderName: req.user?.userId || "Agent",
            senderId: req.user?.userId,
            isPrivateNote,
            status: "sent",
        });
        await Conversation_1.default.findByIdAndUpdate(req.params.id, {
            ...(!isPrivateNote && { lastMessage: content, lastMessageAt: new Date() }),
            $inc: { messageCount: 1 },
            isRead: true,
        });
        // Notify agents on the dashboard
        (0, socket_1.emitToWorkspace)(req.params.wId, "message:new", {
            conversationId: req.params.id,
            message,
        });
        // Only notify widget user if it's not a private note
        if (!isPrivateNote) {
            (0, socket_1.emitToConversation)(req.params.id, "message:new", {
                conversationId: req.params.id,
                message,
            });
            // Also stop typing indicator for widget
            (0, socket_1.emitToConversation)(req.params.id, "agent:typing:stop", {
                conversationId: req.params.id,
            });
        }
        (0, apiResponse_1.sendSuccess)(res, message, 201);
    }
    catch (error) {
        next(error);
    }
}
async function snoozeConversation(req, res, next) {
    (0, apiResponse_1.sendSuccess)(res, { message: "snoozed" });
}
async function exportTranscript(req, res, next) {
    (0, apiResponse_1.sendSuccess)(res, { message: "exported" });
}
async function sendCsat(req, res, next) {
    (0, apiResponse_1.sendSuccess)(res, { message: "csat sent" });
}
async function deleteConversation(req, res, next) {
    (0, apiResponse_1.sendSuccess)(res, { message: "deleted" });
}
async function aiSuggest(req, res, next) {
    try {
        const conversationId = req.params.id;
        const workspaceId = req.params.wId;
        const conversation = await Conversation_1.default.findOne({ _id: conversationId, workspaceId });
        if (!conversation) {
            (0, apiResponse_1.sendError)(res, "Conversation not found", 404);
            return;
        }
        const messages = await Message_1.default.find({ conversationId, workspaceId })
            .sort({ createdAt: 1 })
            .lean();
        const userMessages = messages.filter((m) => m.sender === "user" && !m.isPrivateNote);
        if (userMessages.length === 0) {
            (0, apiResponse_1.sendSuccess)(res, { suggestion: "No customer message to base suggestion on." });
            return;
        }
        const lastUserMessage = userMessages[userMessages.length - 1];
        const lastUserMessageText = lastUserMessage.content;
        const contextMessages = messages.filter((m) => !m.isPrivateNote).slice(-6);
        const chunks = await KnowledgeChunk_1.default.find({ chatbotId: conversation.chatbotId, $text: { $search: lastUserMessageText } }, { score: { $meta: "textScore" } })
            .sort({ score: { $meta: "textScore" } })
            .limit(4)
            .lean();
        let systemPrompt = `You are helping a customer support agent write a reply to a customer.
Based on the knowledge base context and conversation history below,
suggest a clear, professional, and helpful reply.
Write the reply in first person as if you are the agent.
Be concise — 2 to 4 sentences maximum.
Do not include phrases like "As an AI" or "I suggest".
Just write the actual reply text the agent can send.`;
        if (chunks.length > 0) {
            systemPrompt += `\n\nKnowledge Base Context:\n---\n`;
            chunks.forEach((chunk) => {
                systemPrompt += `${chunk.content}\n`;
            });
            systemPrompt += `---`;
        }
        else {
            systemPrompt += `\n\nNo specific knowledge base content found for this query.\nUse general customer support best practices.`;
        }
        const groqMessages = [{ role: "system", content: systemPrompt }];
        contextMessages.forEach((m) => {
            groqMessages.push({
                role: m.sender === "user" ? "user" : "assistant",
                content: m.content,
            });
        });
        groqMessages.push({ role: "user", content: "Now suggest a reply to: " + lastUserMessageText });
        const aiResponse = await (0, groq_service_1.chatWithGroq)({
            messages: groqMessages,
            model: "llama-3.1-8b-instant",
            temperature: 0.3,
            maxTokens: 250,
            workspaceId,
        });
        const sources = chunks.map((c) => c.pageUrl || c.pageTitle).filter(Boolean);
        const uniqueSources = Array.from(new Set(sources));
        (0, apiResponse_1.sendSuccess)(res, {
            suggestion: aiResponse.content,
            basedOn: uniqueSources,
            kbChunksUsed: chunks.length,
            lastUserMessage: lastUserMessageText,
        });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=conversation.controller.js.map