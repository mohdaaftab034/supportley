interface ChatOptions {
    messages: {
        role: "system" | "user" | "assistant";
        content: string;
    }[];
    model?: string;
    temperature?: number;
    maxTokens?: number;
}
export declare function chatWithGemini(options: ChatOptions): Promise<{
    content: string;
    tokensUsed: number;
    model: string;
}>;
export declare function streamChatWithGemini(options: ChatOptions, onChunk: (chunk: string) => void, onDone: (tokensUsed: number) => void): Promise<string>;
export {};
//# sourceMappingURL=gemini.service.d.ts.map