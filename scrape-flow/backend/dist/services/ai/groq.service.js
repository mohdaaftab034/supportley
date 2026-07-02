"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatWithGroq = chatWithGroq;
exports.streamChatWithGroq = streamChatWithGroq;
exports.checkGroqBudget = checkGroqBudget;
const groq_1 = require("../../config/groq");
const constants_1 = require("../../config/constants");
const aiModels_1 = require("../../config/aiModels");
const Workspace_1 = __importDefault(require("../../models/Workspace"));
const User_1 = __importDefault(require("../../models/User"));
function resolveGroqModel(modelId) {
    if (!modelId)
        return constants_1.GROQ_MODELS.fast;
    const modelConfig = (0, aiModels_1.getModelConfig)(modelId);
    if (modelConfig?.provider === "groq" && modelConfig.modelId) {
        return modelConfig.modelId;
    }
    if (modelId in constants_1.GROQ_MODELS) {
        return constants_1.GROQ_MODELS[modelId];
    }
    return modelId;
}
async function chatWithGroq(options) {
    const { messages, model, temperature = 0.7, maxTokens = 500, workspaceId, } = options;
    try {
        const groqModel = resolveGroqModel(model);
        const groq = (0, groq_1.getGroqClient)();
        const response = await groq.chat.completions.create({
            model: groqModel,
            messages,
            temperature,
            max_tokens: maxTokens,
            stream: false,
        });
        const tokensUsed = response.usage?.total_tokens ?? 0;
        await trackGroqUsage(workspaceId, tokensUsed);
        return {
            content: response.choices[0].message.content ?? "",
            tokensUsed,
            model: groqModel,
            finishReason: response.choices[0].finish_reason,
        };
    }
    catch (error) {
        if (error.status === 429) {
            throw new Error("AI_RATE_LIMITED");
        }
        if (!error.status || error.message?.toLowerCase().includes("connection") || error.code === "ECONNRESET" || error.code === "ECONNREFUSED" || error.code === "EAI_AGAIN") {
            throw new Error("AI_CONNECTION_ERROR");
        }
        throw error;
    }
}
async function streamChatWithGroq(options, onChunk, onDone) {
    try {
        const { messages, model, temperature = 0.7, maxTokens = 500, workspaceId, } = options;
        const groqModel = resolveGroqModel(model);
        const groq = (0, groq_1.getGroqClient)();
        const stream = await groq.chat.completions.create({
            model: groqModel,
            messages,
            temperature,
            max_tokens: maxTokens,
            stream: true,
        });
        let fullContent = "";
        let tokensUsed = 0;
        for await (const chunk of stream) {
            const delta = chunk.choices[0]?.delta?.content ?? "";
            fullContent += delta;
            if (delta)
                onChunk(delta);
            const chunkUsage = chunk.usage;
            if (chunkUsage)
                tokensUsed = chunkUsage.total_tokens;
        }
        await trackGroqUsage(workspaceId, tokensUsed);
        onDone(tokensUsed);
        return fullContent;
    }
    catch (error) {
        if (error.status === 429) {
            throw new Error("AI_RATE_LIMITED");
        }
        if (!error.status || error.message?.toLowerCase().includes("connection") || error.code === "ECONNRESET" || error.code === "ECONNREFUSED" || error.code === "EAI_AGAIN") {
            throw new Error("AI_CONNECTION_ERROR");
        }
        throw error;
    }
}
async function checkGroqBudget(workspaceId, estimatedTokens) {
    const workspace = await Workspace_1.default.findById(workspaceId);
    if (!workspace)
        return false;
    const limit = workspace.plan === "enterprise"
        ? Infinity
        : workspace.plan === "pro"
            ? 500_000
            : 100_000;
    if (limit === Infinity)
        return true;
    const owner = await User_1.default.findById(workspace.owner);
    if (!owner)
        return false;
    return (owner.groqTrialUsed + estimatedTokens) < limit;
}
async function trackGroqUsage(workspaceId, tokens) {
    const workspace = await Workspace_1.default.findById(workspaceId);
    if (!workspace)
        return;
    await User_1.default.findByIdAndUpdate(workspace.owner, {
        $inc: { groqTrialUsed: tokens },
    });
}
//# sourceMappingURL=groq.service.js.map