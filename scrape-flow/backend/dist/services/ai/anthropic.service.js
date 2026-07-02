"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatWithAnthropic = chatWithAnthropic;
exports.streamChatWithAnthropic = streamChatWithAnthropic;
const sdk_1 = __importDefault(require("@anthropic-ai/sdk"));
async function chatWithAnthropic(options) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
        throw new Error("ANTHROPIC_API_KEY environment variable is not defined");
    }
    const anthropic = new sdk_1.default({ apiKey });
    const response = await anthropic.messages.create({
        model: options.model || "claude-3-5-sonnet-20241022",
        system: options.system,
        messages: options.messages,
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 500,
    });
    let content = "";
    for (const block of response.content) {
        if (block.type === "text")
            content += block.text;
    }
    return {
        content,
        tokensUsed: (response.usage?.input_tokens ?? 0) + (response.usage?.output_tokens ?? 0),
        model: response.model,
    };
}
async function streamChatWithAnthropic(options, onChunk, onDone) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
        throw new Error("ANTHROPIC_API_KEY environment variable is not defined");
    }
    const anthropic = new sdk_1.default({ apiKey });
    const stream = await anthropic.messages.create({
        model: options.model || "claude-3-5-sonnet-20241022",
        system: options.system,
        messages: options.messages,
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 500,
        stream: true,
    });
    let fullContent = "";
    let totalTokens = 0;
    for await (const event of stream) {
        if (event.type === "content_block_delta" && event.delta && "text" in event.delta) {
            fullContent += event.delta.text;
            onChunk(event.delta.text);
        }
        if (event.type === "message_delta" && event.usage) {
            totalTokens = event.usage.output_tokens;
        }
    }
    onDone(totalTokens);
    return fullContent;
}
//# sourceMappingURL=anthropic.service.js.map