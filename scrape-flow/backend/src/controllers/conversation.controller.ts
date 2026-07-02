import { Response, NextFunction } from "express";
import Conversation from "../models/Conversation";
import Contact from "../models/Contact";
import Message from "../models/Message";
import { sendSuccess, sendError, sendPaginated } from "../utils/apiResponse";
import { parsePagination } from "../utils/pagination";
import { AuthRequest } from "../types";
import { chatWithGroq } from "../services/ai/groq.service";
import KnowledgeChunk from "../models/KnowledgeChunk";
import { emitToWorkspace, emitToConversation } from "../socket/socket";

export async function getConversations(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page, limit, skip, sort } = parsePagination(req.query);
    const filter: any = { workspaceId: req.params.wId };

    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.search) {
      filter.$or = [
        { lastMessage: { $regex: req.query.search, $options: "i" } },
      ];
    }

    const [conversations, total] = await Promise.all([
      Conversation.find(filter).sort(sort).skip(skip).limit(limit).populate("contactId", "name email avatar").populate("assignedTo", "name"),
      Conversation.countDocuments(filter),
    ]);

    sendPaginated(res, conversations, total, page, limit);
  } catch (error) {
    next(error);
  }
}

export async function getConversation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const conversation = await Conversation.findOne({ _id: req.params.id, workspaceId: req.params.wId })
      .populate("contactId")
      .populate("assignedTo", "name email avatar");

    if (!conversation) {
      sendError(res, "Conversation not found", 404);
      return;
    }

    await conversation.updateOne({ isRead: true });
    sendSuccess(res, conversation);
  } catch (error) {
    next(error);
  }
}

export async function updateStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { status } = req.body;
    const update: any = { status };
    if (status === "resolved") update.resolvedAt = new Date();

    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, workspaceId: req.params.wId },
      update,
      { new: true }
    );

    if (!conversation) {
      sendError(res, "Conversation not found", 404);
      return;
    }

    sendSuccess(res, conversation);
  } catch (error) {
    next(error);
  }
}

export async function toggleAutoReply(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { autoReplyEnabled } = req.body;
    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, workspaceId: req.params.wId },
      { autoReplyEnabled },
      { new: true }
    );

    if (!conversation) {
      sendError(res, "Conversation not found", 404);
      return;
    }

    emitToWorkspace(req.params.wId as string, "conversation:updated", {
      conversationId: conversation._id,
      changes: { autoReplyEnabled }
    });

    sendSuccess(res, conversation);
  } catch (error) {
    next(error);
  }
}

export async function assignConversation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { assignedTo } = req.body;
    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, workspaceId: req.params.wId },
      { assignedTo },
      { new: true }
    );

    if (!conversation) {
      sendError(res, "Conversation not found", 404);
      return;
    }

    sendSuccess(res, conversation);
  } catch (error) {
    next(error);
  }
}

export async function addTags(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tags } = req.body;
    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, workspaceId: req.params.wId },
      { $addToSet: { tags: { $each: tags } } },
      { new: true }
    );

    if (!conversation) {
      sendError(res, "Conversation not found", 404);
      return;
    }

    sendSuccess(res, conversation);
  } catch (error) {
    next(error);
  }
}

export async function removeTag(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, workspaceId: req.params.wId },
      { $pull: { tags: req.params.tag } },
      { new: true }
    );

    if (!conversation) {
      sendError(res, "Conversation not found", 404);
      return;
    }

    sendSuccess(res, conversation);
  } catch (error) {
    next(error);
  }
}

export async function getMessages(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = { conversationId: req.params.id, workspaceId: req.params.wId };

    const [messages, total] = await Promise.all([
      Message.find(filter).sort({ createdAt: 1 }).skip(skip).limit(limit),
      Message.countDocuments(filter),
    ]);

    sendPaginated(res, messages, total, page, limit);
  } catch (error) {
    next(error);
  }
}

export async function sendMessage(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { content, type = "text", isPrivateNote = false } = req.validatedBody;

    const message = await Message.create({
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

    await Conversation.findByIdAndUpdate(req.params.id, {
      ...(!isPrivateNote && { lastMessage: content, lastMessageAt: new Date() }),
      $inc: { messageCount: 1 },
      isRead: true,
    });

    // Notify agents on the dashboard
    emitToWorkspace(req.params.wId as string, "message:new", {
      conversationId: req.params.id,
      message,
    });

    // Notify widget user in real-time if it's not a private note
    if (!isPrivateNote) {
      emitToConversation(req.params.id as string, "message:agent", {
        content: message.content,
        senderName: message.senderName,
        timestamp: message.createdAt,
      });
      // Also stop typing indicator for widget
      emitToConversation(req.params.id as string, "agent:typing:stop", {
        conversationId: req.params.id,
      });
    }

    sendSuccess(res, message, 201);
  } catch (error) {
    next(error);
  }
}

export async function snoozeConversation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  sendSuccess(res, { message: "snoozed" });
}

export async function exportTranscript(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  sendSuccess(res, { message: "exported" });
}

export async function sendCsat(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  sendSuccess(res, { message: "csat sent" });
}

export async function deleteConversation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  sendSuccess(res, { message: "deleted" });
}

export async function aiSuggest(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const conversationId = req.params.id as string;
    const workspaceId = req.params.wId as string;

    const conversation = await Conversation.findOne({ _id: conversationId, workspaceId });
    if (!conversation) {
      sendError(res, "Conversation not found", 404);
      return;
    }

    const messages = await Message.find({ conversationId, workspaceId })
      .sort({ createdAt: 1 })
      .lean();

    const userMessages = messages.filter((m: any) => m.sender === "user" && !m.isPrivateNote);
    if (userMessages.length === 0) {
      sendSuccess(res, { suggestion: "No customer message to base suggestion on." });
      return;
    }

    const lastUserMessage = userMessages[userMessages.length - 1];
    const lastUserMessageText = lastUserMessage.content;

    const contextMessages = messages.filter((m: any) => !m.isPrivateNote).slice(-6);

    const chunks = await KnowledgeChunk.find(
      { chatbotId: conversation.chatbotId, $text: { $search: lastUserMessageText } },
      { score: { $meta: "textScore" } }
    )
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
    } else {
      systemPrompt += `\n\nNo specific knowledge base content found for this query.\nUse general customer support best practices.`;
    }

    const groqMessages: any[] = [{ role: "system", content: systemPrompt }];

    contextMessages.forEach((m: any) => {
      groqMessages.push({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.content,
      });
    });

    groqMessages.push({ role: "user", content: "Now suggest a reply to: " + lastUserMessageText });

    const aiResponse = await chatWithGroq({
      messages: groqMessages,
      model: "llama-3.1-8b-instant",
      temperature: 0.3,
      maxTokens: 250,
      workspaceId,
    });

    const sources = chunks.map((c: any) => c.pageUrl || c.pageTitle).filter(Boolean);
    const uniqueSources = Array.from(new Set(sources));

    sendSuccess(res, {
      suggestion: aiResponse.content,
      basedOn: uniqueSources,
      kbChunksUsed: chunks.length,
      lastUserMessage: lastUserMessageText,
    });
  } catch (error) {
    next(error);
  }
}
