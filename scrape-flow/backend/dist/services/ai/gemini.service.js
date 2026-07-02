"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatWithGemini = chatWithGemini;
exports.streamChatWithGemini = streamChatWithGemini;
const generative_ai_1 = require("@google/generative-ai");
async function chatWithGemini(options) {
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) {
        throw new Error("GOOGLE_AI_API_KEY environment variable is not defined");
    }
    const genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
        model: options.model || "gemini-1.5-pro",
        generationConfig: {
            temperature: options.temperature ?? 0.7,
            maxOutputTokens: options.maxTokens ?? 500,
        },
    });
    const systemMsg = options.messages.find((m) => m.role === "system");
    const chatMessages = options.messages.filter((m) => m.role !== "system");
    const contents = [];
    for (const msg of chatMessages) {
        contents.push({
            role: msg.role === "assistant" ? "model" : "user",
            parts: [{ text: msg.content }],
        });
    }
    const result = await model.generateContent({
        contents,
        systemInstruction: systemMsg ? { role: "user", parts: [{ text: systemMsg.content }] } : undefined,
    });
    const response = result.response;
    const text = response.text();
    const usage = response.usageMetadata;
    const tokensUsed = usage
        ? (usage.promptTokenCount ?? 0) + (usage.candidatesTokenCount ?? 0)
        : Math.ceil(text.length / 4);
    return {
        content: text,
        tokensUsed,
        model: options.model || "gemini-1.5-pro",
    };
}
async function streamChatWithGemini(options, onChunk, onDone) {
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) {
        throw new Error("GOOGLE_AI_API_KEY environment variable is not defined");
    }
    const genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
        model: options.model || "gemini-1.5-pro",
        generationConfig: {
            temperature: options.temperature ?? 0.7,
            maxOutputTokens: options.maxTokens ?? 500,
        },
    });
    const systemMsg = options.messages.find((m) => m.role === "system");
    const chatMessages = options.messages.filter((m) => m.role !== "system");
    const contents = [];
    for (const msg of chatMessages) {
        contents.push({
            role: msg.role === "assistant" ? "model" : "user",
            parts: [{ text: msg.content }],
        });
    }
    const result = await model.generateContentStream({
        contents,
        systemInstruction: systemMsg ? { role: "user", parts: [{ text: systemMsg.content }] } : undefined,
    });
    let fullContent = "";
    for await (const chunk of result.stream) {
        const text = chunk.text();
        fullContent += text;
        if (text)
            onChunk(text);
    }
    const usage = (await result.response).usageMetadata;
    const tokensUsed = usage
        ? (usage.promptTokenCount ?? 0) + (usage.candidatesTokenCount ?? 0)
        : Math.ceil(fullContent.length / 4);
    onDone(tokensUsed);
    return fullContent;
}
//# sourceMappingURL=gemini.service.js.map