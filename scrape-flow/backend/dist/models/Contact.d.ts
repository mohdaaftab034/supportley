import mongoose, { Document, Types } from "mongoose";
export interface IContact extends Document {
    workspaceId: Types.ObjectId;
    name: string;
    email?: string;
    phone?: string;
    avatar?: string;
    location?: string;
    isOnline: boolean;
    lastSeenAt?: Date;
    tags: string[];
    customFields: Record<string, any>;
    totalConversations: number;
    metadata?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IContact, {}, {}, {}, mongoose.Document<unknown, {}, IContact, {}, {}> & IContact & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Contact.d.ts.map