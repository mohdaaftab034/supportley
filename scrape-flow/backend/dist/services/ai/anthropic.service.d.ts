import Anthropic from "@anthropic-ai/sdk";
interface ChatOptions {
    system?: string;
    messages: {
        role: "user" | "assistant";
        content: string;
    }[];
    model?: string;
    temperature?: number;
    maxTokens?: number;
}
export declare function chatWithAnthropic(options: ChatOptions): Promise<{
    content: string;
    tokensUsed: number;
    model: Anthropic.Messages.Model;
}>;
export declare function streamChatWithAnthropic(options: ChatOptions, onChunk: (chunk: string) => void, onDone: (tokensUsed: number) => void): Promise<string>;
export {};
//# sourceMappingURL=anthropic.service.d.ts.map