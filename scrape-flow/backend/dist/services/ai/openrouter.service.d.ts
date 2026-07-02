interface ChatOptions {
    messages: {
        role: "system" | "user" | "assistant";
        content: string;
    }[];
    model?: string;
    temperature?: number;
    maxTokens?: number;
}
export declare function chatWithOpenRouter(options: ChatOptions): Promise<{
    content: string;
    tokensUsed: number;
    model: string;
    finishReason: string;
}>;
export declare function streamChatWithOpenRouter(options: ChatOptions, onChunk: (chunk: string) => void, onDone: (tokensUsed: number) => void): Promise<string>;
export {};
//# sourceMappingURL=openrouter.service.d.ts.map