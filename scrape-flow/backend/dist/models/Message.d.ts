import mongoose, { Document, Types } from "mongoose";
export interface IMessage extends Document {
    conversationId: Types.ObjectId;
    workspaceId: Types.ObjectId;
    content: string;
    type: "text" | "image" | "file" | "system";
    sender: "user" | "bot" | "agent";
    senderName: string;
    senderAvatar?: string;
    senderId?: Types.ObjectId;
    isPrivateNote: boolean;
    aiModel?: string;
    aiTokensUsed?: number;
    aiConfidence?: number;
    sourcesUsed?: string[];
    attachments: {
        url: string;
        name: string;
        type: string;
        size: number;
    }[];
    reactions: {
        emoji: string;
        userId: Types.ObjectId;
    }[];
    status: "sent" | "delivered" | "read";
    createdAt: Date;
}
declare const _default: mongoose.Model<IMessage, {}, {}, {}, mongoose.Document<unknown, {}, IMessage, {}, {}> & IMessage & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Message.d.ts.map