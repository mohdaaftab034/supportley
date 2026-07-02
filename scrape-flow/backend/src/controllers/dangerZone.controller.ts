import { Response, NextFunction } from "express";
import User from "../models/User";
import Workspace from "../models/Workspace";
import ApiKey from "../models/ApiKey";
import Webhook from "../models/Webhook";
import Conversation from "../models/Conversation";
import Message from "../models/Message";
import Contact from "../models/Contact";
import { sendSuccess, sendError } from "../utils/apiResponse";
import { AuthRequest } from "../types";

export async function deleteAllConversations(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;
    const { confirmText } = req.body;

    if (confirmText !== "DELETE") {
      sendError(res, 'Type DELETE to confirm', 400);
      return;
    }

    const [convResult, msgResult] = await Promise.all([
      Conversation.deleteMany({ workspaceId }),
      Message.deleteMany({ workspaceId }),
    ]);

    sendSuccess(res, {
      message: `Deleted ${convResult.deletedCount} conversations and ${msgResult.deletedCount} messages.`,
    });
  } catch (error) {
    next(error);
  }
}

export async function resetChatbot(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;
    const { chatbotId } = req.params;
    const { confirmText } = req.body;

    if (confirmText !== "RESET") {
      sendError(res, 'Type RESET to confirm', 400);
      return;
    }

    const Chatbot = (await import("../models/Chatbot")).default;
    const KnowledgeSource = (await import("../models/KnowledgeSource")).default;
    const KnowledgeChunk = (await import("../models/KnowledgeChunk")).default;

    const chatbot = await Chatbot.findOne({ _id: chatbotId, workspaceId });
    if (!chatbot) {
      sendError(res, "Chatbot not found", 404);
      return;
    }

    // Reset to defaults
    await Chatbot.findByIdAndUpdate(chatbotId, {
      appearance: {},
      behavior: {},
    });

    // Delete knowledge base
    const sources = await KnowledgeSource.find({ chatbotId }).select("_id");
    const sourceIds = sources.map(s => s._id);

    await Promise.all([
      KnowledgeSource.deleteMany({ chatbotId }),
      KnowledgeChunk.deleteMany({ sourceId: { $in: sourceIds } }),
    ]);

    sendSuccess(res, { message: "Chatbot reset to default settings. Knowledge base cleared." });
  } catch (error) {
    next(error);
  }
}

export async function transferOwnership(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;
    const currentOwnerId = req.user?.userId;
    const { newOwnerEmail, confirmText } = req.body;

    if (confirmText !== "TRANSFER") {
      sendError(res, 'Type TRANSFER to confirm', 400);
      return;
    }

    const newOwner = await User.findOne({ email: newOwnerEmail.toLowerCase() });
    if (!newOwner) {
      sendError(res, "User not found with that email", 404);
      return;
    }

    const TeamMember = (await import("../models/TeamMember")).default;
    const newOwnerMembership = await TeamMember.findOne({
      workspaceId, userId: newOwner._id, isActive: true,
    });

    if (!newOwnerMembership) {
      sendError(res, "The new owner must already be a member of this workspace", 400);
      return;
    }

    await Promise.all([
      TeamMember.findOneAndUpdate(
        { workspaceId, userId: currentOwnerId },
        { role: "admin" }
      ),
      TeamMember.findByIdAndUpdate(newOwnerMembership._id, { role: "owner" }),
      Workspace.findByIdAndUpdate(workspaceId, { owner: newOwner._id }),
    ]);

    sendSuccess(res, {
      message: `Ownership transferred to ${newOwner.name}. You are now an Admin.`,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteWorkspace(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;
    const { confirmText } = req.body;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      sendError(res, "Not found", 404);
      return;
    }

    if (confirmText !== workspace.name) {
      sendError(res, `Type "${workspace.name}" to confirm deletion`, 400);
      return;
    }

    const Chatbot = (await import("../models/Chatbot")).default;
    const KnowledgeSource = (await import("../models/KnowledgeSource")).default;
    const KnowledgeChunk = (await import("../models/KnowledgeChunk")).default;
    const TeamMember = (await import("../models/TeamMember")).default;
    const Invitation = (await import("../models/Invitation")).default;
    const AnalyticsEvent = (await import("../models/AnalyticsEvent")).default;
    const Notification = (await import("../models/Notification")).default;
    const Lead = (await import("../models/Lead")).default;

    await Promise.all([
      Conversation.deleteMany({ workspaceId }),
      Message.deleteMany({ workspaceId }),
      Contact.deleteMany({ workspaceId }),
      Lead.deleteMany({ workspaceId }),
      Chatbot.deleteMany({ workspaceId }),
      KnowledgeSource.deleteMany({ workspaceId }),
      TeamMember.deleteMany({ workspaceId }),
      Invitation.deleteMany({ workspaceId }),
      ApiKey.deleteMany({ workspaceId }),
      Webhook.deleteMany({ workspaceId }),
      AnalyticsEvent.deleteMany({ workspaceId }),
      Notification.deleteMany({ workspaceId }),
      Workspace.findByIdAndDelete(workspaceId),
    ]);

    // Clean up knowledge chunks (separate because they reference sourceId, not workspaceId)
    const sources = await KnowledgeSource.find({ workspaceId }).select("_id");
    const sourceIds = sources.map(s => s._id);
    await KnowledgeChunk.deleteMany({ sourceId: { $in: sourceIds } });

    sendSuccess(res, { message: "Workspace and all associated data permanently deleted." });
  } catch (error) {
    next(error);
  }
}
