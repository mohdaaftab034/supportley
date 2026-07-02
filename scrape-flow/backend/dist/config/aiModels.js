"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AI_MODELS = void 0;
exports.getModelConfig = getModelConfig;
exports.isModelAllowedForPlan = isModelAllowedForPlan;
exports.getDefaultModelForPlan = getDefaultModelForPlan;
exports.AI_MODELS = {
    groq: {
        id: "groq",
        name: "Groq",
        provider: "groq",
        modelId: "llama-3.1-8b-instant",
        plan: "free",
    },
    deepseek: {
        id: "deepseek",
        name: "DeepSeek",
        provider: "deepseek",
        modelId: "deepseek-chat",
        plan: "free",
    },
    openrouter: {
        id: "openrouter",
        name: "OpenRouter",
        provider: "openrouter",
        modelId: "meta-llama/llama-3.1-8b-instruct:free",
        plan: "free",
    },
    chatgpt: {
        id: "chatgpt",
        name: "ChatGPT",
        provider: "openai",
        modelId: "gpt-4o",
        plan: "pro",
    },
    claude: {
        id: "claude",
        name: "Claude",
        provider: "anthropic",
        modelId: "claude-3-5-sonnet-20241022",
        plan: "pro",
    },
    gemini: {
        id: "gemini",
        name: "Gemini",
        provider: "google",
        modelId: "gemini-1.5-pro",
        plan: "pro",
    },
};
function getModelConfig(modelId) {
    return exports.AI_MODELS[modelId] || null;
}
function isModelAllowedForPlan(modelId, plan) {
    const config = getModelConfig(modelId);
    if (!config)
        return false;
    if (config.plan === "free")
        return true;
    if (config.plan === "pro")
        return plan === "pro" || plan === "enterprise";
    if (config.plan === "enterprise")
        return plan === "enterprise";
    return false;
}
function getDefaultModelForPlan(plan) {
    if (plan === "enterprise" || plan === "pro")
        return "chatgpt";
    return "groq";
}
//# sourceMappingURL=aiModels.js.map