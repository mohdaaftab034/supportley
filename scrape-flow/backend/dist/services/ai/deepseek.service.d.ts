interface ChatOptions {
    messages: {
        role: "system" | "user" | "assistant";
        content: string;
    }[];
    model?: string;
    temperature?: number;
    maxTokens?: number;
}
export declare function chatWithDeepSeek(options: ChatOptions): Promise<{
    content: string;
    tokensUsed: number;
    model: string;
    finishReason: string;
}>;
export declare function streamChatWithDeepSeek(options: ChatOptions, onChunk: (chunk: string) => void, onDone: (tokensUsed: number) => void): Promise<string>;
export {};
//# sourceMappingURL=deepseek.service.d.ts.map