export interface AIMessage {
    role: "system" | "user" | "assistant";
    content: string;
}
interface AIOptions {
    messages: AIMessage[];
    modelId: string;
    workspaceId: string;
    temperature?: number;
    maxTokens?: number;
}
interface AIResponse {
    content: string;
    tokensUsed: number;
    model: string;
    finishReason?: string;
}
export declare function chatWithAI(options: AIOptions): Promise<AIResponse>;
export declare function streamChatWithAI(options: AIOptions, onChunk: (chunk: string) => void, onDone: (tokensUsed: number) => void): Promise<string>;
export {};
//# sourceMappingURL=aiRouter.service.d.ts.map