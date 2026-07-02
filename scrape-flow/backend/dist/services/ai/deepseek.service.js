"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatWithDeepSeek = chatWithDeepSeek;
exports.streamChatWithDeepSeek = streamChatWithDeepSeek;
const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";
async function chatWithDeepSeek(options) {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
        throw new Error("DEEPSEEK_API_KEY environment variable is not defined");
    }
    const response = await fetch(DEEPSEEK_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: options.model || "deepseek-chat",
            messages: options.messages,
            temperature: options.temperature ?? 0.7,
            max_tokens: options.maxTokens ?? 500,
            stream: false,
        }),
    });
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`DeepSeek API error (${response.status}): ${error}`);
    }
    const data = await response.json();
    return {
        content: data.choices[0]?.message?.content || "",
        tokensUsed: data.usage?.total_tokens ?? 0,
        model: data.model,
        finishReason: data.choices[0]?.finish_reason,
    };
}
async function streamChatWithDeepSeek(options, onChunk, onDone) {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
        throw new Error("DEEPSEEK_API_KEY environment variable is not defined");
    }
    const response = await fetch(DEEPSEEK_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: options.model || "deepseek-chat",
            messages: options.messages,
            temperature: options.temperature ?? 0.7,
            max_tokens: options.maxTokens ?? 500,
            stream: true,
        }),
    });
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`DeepSeek API error (${response.status}): ${error}`);
    }
    const reader = response.body?.getReader();
    if (!reader)
        throw new Error("DeepSeek stream not available");
    const decoder = new TextDecoder();
    let fullContent = "";
    let buffer = "";
    while (true) {
        const { done, value } = await reader.read();
        if (done)
            break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith("data: "))
                continue;
            const jsonStr = trimmed.slice(6);
            if (jsonStr === "[DONE]")
                continue;
            try {
                const chunk = JSON.parse(jsonStr);
                const delta = chunk.choices?.[0]?.delta?.content || "";
                if (delta) {
                    fullContent += delta;
                    onChunk(delta);
                }
            }
            catch {
                // skip malformed chunks
            }
        }
    }
    onDone(Math.ceil(fullContent.length / 4));
    return fullContent;
}
//# sourceMappingURL=deepseek.service.js.map