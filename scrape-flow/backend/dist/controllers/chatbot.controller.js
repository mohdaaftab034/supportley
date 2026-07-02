"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getChatbots = getChatbots;
exports.createChatbot = createChatbot;
exports.getChatbot = getChatbot;
exports.updateChatbot = updateChatbot;
exports.updateAppearance = updateAppearance;
exports.updateBehavior = updateBehavior;
exports.deleteChatbot = deleteChatbot;
exports.regenerateId = regenerateId;
const crypto_1 = __importDefault(require("crypto"));
const Chatbot_1 = __importDefault(require("../models/Chatbot"));
const apiResponse_1 = require("../utils/apiResponse");
async function getChatbots(req, res, next) {
    try {
        const chatbots = await Chatbot_1.default.find({ workspaceId: req.params.wId });
        (0, apiResponse_1.sendSuccess)(res, chatbots);
    }
    catch (error) {
        next(error);
    }
}
async function createChatbot(req, res, next) {
    try {
        const { name } = req.validatedBody;
        const chatbot = await Chatbot_1.default.create({
            workspaceId: req.params.wId,
            name,
            embedCode: crypto_1.default.randomBytes(16).toString("hex"),
        });
        (0, apiResponse_1.sendSuccess)(res, chatbot, 201);
    }
    catch (error) {
        next(error);
    }
}
async function getChatbot(req, res, next) {
    try {
        const chatbot = await Chatbot_1.default.findOne({ _id: req.params.id, workspaceId: req.params.wId });
        if (!chatbot) {
            (0, apiResponse_1.sendError)(res, "Chatbot not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, chatbot);
    }
    catch (error) {
        next(error);
    }
}
async function updateChatbot(req, res, next) {
    try {
        const chatbot = await Chatbot_1.default.findOneAndUpdate({ _id: req.params.id, workspaceId: req.params.wId }, req.validatedBody, { new: true });
        if (!chatbot) {
            (0, apiResponse_1.sendError)(res, "Chatbot not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, chatbot);
    }
    catch (error) {
        next(error);
    }
}
async function updateAppearance(req, res, next) {
    try {
        const chatbot = await Chatbot_1.default.findOneAndUpdate({ _id: req.params.id, workspaceId: req.params.wId }, { appearance: req.validatedBody }, { new: true });
        if (!chatbot) {
            (0, apiResponse_1.sendError)(res, "Chatbot not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, chatbot);
    }
    catch (error) {
        next(error);
    }
}
async function updateBehavior(req, res, next) {
    try {
        const chatbot = await Chatbot_1.default.findOneAndUpdate({ _id: req.params.id, workspaceId: req.params.wId }, { behavior: req.validatedBody }, { new: true });
        if (!chatbot) {
            (0, apiResponse_1.sendError)(res, "Chatbot not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, chatbot);
    }
    catch (error) {
        next(error);
    }
}
async function deleteChatbot(req, res, next) {
    try {
        const chatbot = await Chatbot_1.default.findOneAndDelete({ _id: req.params.id, workspaceId: req.params.wId });
        if (!chatbot) {
            (0, apiResponse_1.sendError)(res, "Chatbot not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, { message: "Chatbot deleted" });
    }
    catch (error) {
        next(error);
    }
}
async function regenerateId(req, res, next) {
    try {
        const chatbot = await Chatbot_1.default.findOneAndUpdate({ _id: req.params.id, workspaceId: req.params.wId }, { embedCode: crypto_1.default.randomBytes(16).toString("hex") }, { new: true });
        if (!chatbot) {
            (0, apiResponse_1.sendError)(res, "Chatbot not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, { embedCode: chatbot.embedCode });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=chatbot.controller.js.map