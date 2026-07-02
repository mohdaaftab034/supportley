import Groq from "groq-sdk";
interface ChatOptions {
    messages: Groq.Chat.ChatCompletionMessageParam[];
    model?: string;
    temperature?: number;
    maxTokens?: number;
    workspaceId: string;
}
export declare function chatWithGroq(options: ChatOptions): Promise<{
    content: string;
    tokensUsed: number;
    model: string;
    finishReason: "length" | "stop" | "tool_calls" | "function_call";
}>;
export declare function streamChatWithGroq(options: ChatOptions, onChunk: (chunk: string) => void, onDone: (tokensUsed: number) => void): Promise<string>;
export declare function checkGroqBudget(workspaceId: string, estimatedTokens: number): Promise<boolean>;
export {};
//# sourceMappingURL=groq.service.d.ts.map