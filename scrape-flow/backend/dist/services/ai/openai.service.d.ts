interface ChatOptions {
    messages: {
        role: "system" | "user" | "assistant";
        content: string;
    }[];
    model?: string;
    temperature?: number;
    maxTokens?: number;
}
export declare function chatWithOpenAI(options: ChatOptions): Promise<{
    content: string;
    tokensUsed: number;
    model: string;
    finishReason: "length" | "stop" | "tool_calls" | "function_call" | "content_filter";
}>;
export declare function streamChatWithOpenAI(options: ChatOptions, onChunk: (chunk: string) => void, onDone: (tokensUsed: number) => void): Promise<string>;
export {};
//# sourceMappingURL=openai.service.d.ts.map