import { Types } from "mongoose";
/**
 * Layer 2: Check Chatbot Daily Limit
 */
export declare function checkDailyChatbotLimit(chatbotId: string | Types.ObjectId, limit: number): Promise<{
    allowed: boolean;
    count: number;
}>;
export declare function incrementDailyChatbotLimit(chatbotId: string | Types.ObjectId): Promise<void>;
/**
 * Paid AI Token Budget Checking and Tracking
 */
export declare function checkPaidTokenBudget(workspaceId: string | Types.ObjectId, limit: number): Promise<boolean>;
export declare function incrementPaidTokenBudget(workspaceId: string | Types.ObjectId, tokens: number): Promise<void>;
//# sourceMappingURL=rateLimit.service.d.ts.map