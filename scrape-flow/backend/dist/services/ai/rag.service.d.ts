import { AIMessage } from "./aiRouter.service";
export declare function retrieveRelevantContext(chatbotId: string, query: string, maxChunks?: number, maxTokens?: number): Promise<string>;
export declare function retrieveRelevantChunks(chatbotId: string, userQuery: string, maxTokenBudget?: number): Promise<{
    context: string;
    chunksUsed: number;
}>;
export declare function buildAIMessages(conversation: any, chatbot: any, userMessage: string, contextMemory?: number): Promise<AIMessage[]>;
//# sourceMappingURL=rag.service.d.ts.map