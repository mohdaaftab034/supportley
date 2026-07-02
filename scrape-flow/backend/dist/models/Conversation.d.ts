import mongoose, { Document, Types } from "mongoose";
export interface IConversation extends Document {
    workspaceId: Types.ObjectId;
    chatbotId: Types.ObjectId;
    contactId: Types.ObjectId;
    assignedTo?: Types.ObjectId;
    status: "open" | "resolved" | "pending" | "spam";
    priority: "urgent" | "high" | "medium" | "low";
    tags: string[];
    source: "widget" | "api";
    isRead: boolean;
    autoReplyEnabled: boolean;
    aiSummary?: string;
    lastAIConfidence?: number;
    wasEscalated: boolean;
    escalatedAt?: Date;
    csatScore?: number;
    csatSubmittedAt?: Date;
    messageCount: number;
    firstResponseAt?: Date;
    resolvedAt?: Date;
    sessionData: {
        userAgent?: string;
        ipCountry?: string;
        pageUrl?: string;
        referrer?: string;
    };
    lastMessage: string;
    lastMessageAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IConversation, {}, {}, {}, mongoose.Document<unknown, {}, IConversation, {}, {}> & IConversation & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Conversation.d.ts.map