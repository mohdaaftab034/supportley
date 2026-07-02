"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatWithAI = chatWithAI;
exports.streamChatWithAI = streamChatWithAI;
const groq_service_1 = require("./groq.service");
const openai_service_1 = require("./openai.service");
const anthropic_service_1 = require("./anthropic.service");
const deepseek_service_1 = require("./deepseek.service");
const openrouter_service_1 = require("./openrouter.service");
const gemini_service_1 = require("./gemini.service");
const aiModels_1 = require("../../config/aiModels");
const Workspace_1 = __importDefault(require("../../models/Workspace"));
async function chatWithAI(options) {
    const { messages, modelId, workspaceId, temperature, maxTokens } = options;
    const modelConfig = (0, aiModels_1.getModelConfig)(modelId);
    if (!modelConfig) {
        throw new Error(`AI model "${modelId}" is not recognized.`);
    }
    const workspace = await Workspace_1.default.findById(workspaceId).select("plan").lean();
    if (!workspace) {
        throw new Error("Workspace not found");
    }
    if (!(0, aiModels_1.isModelAllowedForPlan)(modelId, workspace.plan || "starter")) {
        throw new Error(`PAYMENT_REQUIRED: "${modelConfig.name}" requires a ${modelConfig.plan} plan.`);
    }
    switch (modelConfig.provider) {
        case "groq":
            return (0, groq_service_1.chatWithGroq)({
                messages: messages,
                model: modelId,
                temperature,
                maxTokens,
                workspaceId,
            });
        case "deepseek":
            return (0, deepseek_service_1.chatWithDeepSeek)({
                messages: messages,
                model: modelConfig.modelId,
                temperature,
                maxTokens,
            });
        case "openrouter":
            return (0, openrouter_service_1.chatWithOpenRouter)({
                messages: messages,
                model: modelConfig.modelId,
                temperature,
                maxTokens,
            });
        case "openai":
            return (0, openai_service_1.chatWithOpenAI)({
                messages: messages,
                model: modelConfig.modelId,
                temperature,
                maxTokens,
            });
        case "anthropic": {
            const systemMsg = messages.find((m) => m.role === "system");
            const chatMessages = messages.filter((m) => m.role !== "system");
            return (0, anthropic_service_1.chatWithAnthropic)({
                system: systemMsg?.content,
                messages: chatMessages,
                model: modelConfig.modelId,
                temperature,
                maxTokens,
            });
        }
        case "google":
            return (0, gemini_service_1.chatWithGemini)({
                messages: messages,
                model: modelConfig.modelId,
                temperature,
                maxTokens,
            });
        default:
            throw new Error(`Unsupported AI provider: ${modelConfig.provider}`);
    }
}
async function streamChatWithAI(options, onChunk, onDone) {
    const { messages, modelId, workspaceId, temperature, maxTokens } = options;
    const modelConfig = (0, aiModels_1.getModelConfig)(modelId);
    if (!modelConfig) {
        throw new Error(`AI model "${modelId}" is not recognized.`);
    }
    const workspace = await Workspace_1.default.findById(workspaceId).select("plan").lean();
    if (!workspace) {
        throw new Error("Workspace not found");
    }
    if (!(0, aiModels_1.isModelAllowedForPlan)(modelId, workspace.plan || "starter")) {
        throw new Error(`PAYMENT_REQUIRED: "${modelConfig.name}" requires a ${modelConfig.plan} plan.`);
    }
    switch (modelConfig.provider) {
        case "groq":
            return (0, groq_service_1.streamChatWithGroq)({
                messages: messages,
                model: modelId,
                temperature,
                maxTokens,
                workspaceId,
            }, onChunk, onDone);
        case "deepseek":
            return (0, deepseek_service_1.streamChatWithDeepSeek)({
                messages: messages,
                model: modelConfig.modelId,
                temperature,
                maxTokens,
            }, onChunk, onDone);
        case "openrouter":
            return (0, openrouter_service_1.streamChatWithOpenRouter)({
                messages: messages,
                model: modelConfig.modelId,
                temperature,
                maxTokens,
            }, onChunk, onDone);
        case "openai":
            return (0, openai_service_1.streamChatWithOpenAI)({
                messages: messages,
                model: modelConfig.modelId,
                temperature,
                maxTokens,
            }, onChunk, onDone);
        case "anthropic": {
            const systemMsg = messages.find((m) => m.role === "system");
            const chatMessages = messages.filter((m) => m.role !== "system");
            return (0, anthropic_service_1.streamChatWithAnthropic)({
                system: systemMsg?.content,
                messages: chatMessages,
                model: modelConfig.modelId,
                temperature,
                maxTokens,
            }, onChunk, onDone);
        }
        case "google":
            return (0, gemini_service_1.streamChatWithGemini)({
                messages: messages,
                model: modelConfig.modelId,
                temperature,
                maxTokens,
            }, onChunk, onDone);
        default:
            throw new Error(`Unsupported AI provider: ${modelConfig.provider}`);
    }
}
//# sourceMappingURL=aiRouter.service.js.map