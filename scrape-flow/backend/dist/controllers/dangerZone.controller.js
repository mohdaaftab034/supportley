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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAllConversations = deleteAllConversations;
exports.resetChatbot = resetChatbot;
exports.transferOwnership = transferOwnership;
exports.deleteWorkspace = deleteWorkspace;
const User_1 = __importDefault(require("../models/User"));
const Workspace_1 = __importDefault(require("../models/Workspace"));
const ApiKey_1 = __importDefault(require("../models/ApiKey"));
const Webhook_1 = __importDefault(require("../models/Webhook"));
const Conversation_1 = __importDefault(require("../models/Conversation"));
const Message_1 = __importDefault(require("../models/Message"));
const Contact_1 = __importDefault(require("../models/Contact"));
const apiResponse_1 = require("../utils/apiResponse");
async function deleteAllConversations(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const { confirmText } = req.body;
        if (confirmText !== "DELETE") {
            (0, apiResponse_1.sendError)(res, 'Type DELETE to confirm', 400);
            return;
        }
        const [convResult, msgResult] = await Promise.all([
            Conversation_1.default.deleteMany({ workspaceId }),
            Message_1.default.deleteMany({ workspaceId }),
        ]);
        (0, apiResponse_1.sendSuccess)(res, {
            message: `Deleted ${convResult.deletedCount} conversations and ${msgResult.deletedCount} messages.`,
        });
    }
    catch (error) {
        next(error);
    }
}
async function resetChatbot(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const { chatbotId } = req.params;
        const { confirmText } = req.body;
        if (confirmText !== "RESET") {
            (0, apiResponse_1.sendError)(res, 'Type RESET to confirm', 400);
            return;
        }
        const Chatbot = (await Promise.resolve().then(() => __importStar(require("../models/Chatbot")))).default;
        const KnowledgeSource = (await Promise.resolve().then(() => __importStar(require("../models/KnowledgeSource")))).default;
        const KnowledgeChunk = (await Promise.resolve().then(() => __importStar(require("../models/KnowledgeChunk")))).default;
        const chatbot = await Chatbot.findOne({ _id: chatbotId, workspaceId });
        if (!chatbot) {
            (0, apiResponse_1.sendError)(res, "Chatbot not found", 404);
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
        (0, apiResponse_1.sendSuccess)(res, { message: "Chatbot reset to default settings. Knowledge base cleared." });
    }
    catch (error) {
        next(error);
    }
}
async function transferOwnership(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const currentOwnerId = req.user?.userId;
        const { newOwnerEmail, confirmText } = req.body;
        if (confirmText !== "TRANSFER") {
            (0, apiResponse_1.sendError)(res, 'Type TRANSFER to confirm', 400);
            return;
        }
        const newOwner = await User_1.default.findOne({ email: newOwnerEmail.toLowerCase() });
        if (!newOwner) {
            (0, apiResponse_1.sendError)(res, "User not found with that email", 404);
            return;
        }
        const TeamMember = (await Promise.resolve().then(() => __importStar(require("../models/TeamMember")))).default;
        const newOwnerMembership = await TeamMember.findOne({
            workspaceId, userId: newOwner._id, isActive: true,
        });
        if (!newOwnerMembership) {
            (0, apiResponse_1.sendError)(res, "The new owner must already be a member of this workspace", 400);
            return;
        }
        await Promise.all([
            TeamMember.findOneAndUpdate({ workspaceId, userId: currentOwnerId }, { role: "admin" }),
            TeamMember.findByIdAndUpdate(newOwnerMembership._id, { role: "owner" }),
            Workspace_1.default.findByIdAndUpdate(workspaceId, { owner: newOwner._id }),
        ]);
        (0, apiResponse_1.sendSuccess)(res, {
            message: `Ownership transferred to ${newOwner.name}. You are now an Admin.`,
        });
    }
    catch (error) {
        next(error);
    }
}
async function deleteWorkspace(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const { confirmText } = req.body;
        const workspace = await Workspace_1.default.findById(workspaceId);
        if (!workspace) {
            (0, apiResponse_1.sendError)(res, "Not found", 404);
            return;
        }
        if (confirmText !== workspace.name) {
            (0, apiResponse_1.sendError)(res, `Type "${workspace.name}" to confirm deletion`, 400);
            return;
        }
        const Chatbot = (await Promise.resolve().then(() => __importStar(require("../models/Chatbot")))).default;
        const KnowledgeSource = (await Promise.resolve().then(() => __importStar(require("../models/KnowledgeSource")))).default;
        const KnowledgeChunk = (await Promise.resolve().then(() => __importStar(require("../models/KnowledgeChunk")))).default;
        const TeamMember = (await Promise.resolve().then(() => __importStar(require("../models/TeamMember")))).default;
        const Invitation = (await Promise.resolve().then(() => __importStar(require("../models/Invitation")))).default;
        const AnalyticsEvent = (await Promise.resolve().then(() => __importStar(require("../models/AnalyticsEvent")))).default;
        const Notification = (await Promise.resolve().then(() => __importStar(require("../models/Notification")))).default;
        const Lead = (await Promise.resolve().then(() => __importStar(require("../models/Lead")))).default;
        await Promise.all([
            Conversation_1.default.deleteMany({ workspaceId }),
            Message_1.default.deleteMany({ workspaceId }),
            Contact_1.default.deleteMany({ workspaceId }),
            Lead.deleteMany({ workspaceId }),
            Chatbot.deleteMany({ workspaceId }),
            KnowledgeSource.deleteMany({ workspaceId }),
            TeamMember.deleteMany({ workspaceId }),
            Invitation.deleteMany({ workspaceId }),
            ApiKey_1.default.deleteMany({ workspaceId }),
            Webhook_1.default.deleteMany({ workspaceId }),
            AnalyticsEvent.deleteMany({ workspaceId }),
            Notification.deleteMany({ workspaceId }),
            Workspace_1.default.findByIdAndDelete(workspaceId),
        ]);
        // Clean up knowledge chunks (separate because they reference sourceId, not workspaceId)
        const sources = await KnowledgeSource.find({ workspaceId }).select("_id");
        const sourceIds = sources.map(s => s._id);
        await KnowledgeChunk.deleteMany({ sourceId: { $in: sourceIds } });
        (0, apiResponse_1.sendSuccess)(res, { message: "Workspace and all associated data permanently deleted." });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=dangerZone.controller.js.map