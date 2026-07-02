import mongoose, { Document, Types } from "mongoose";
export interface ILead extends Document {
    workspaceId: Types.ObjectId;
    chatbotId: Types.ObjectId;
    conversationId?: Types.ObjectId;
    name: string;
    email?: string;
    phone?: string;
    customFields: Record<string, any>;
    source: "widget" | "api";
    status: "new" | "contacted" | "qualified" | "lost";
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<ILead, {}, {}, {}, mongoose.Document<unknown, {}, ILead, {}, {}> & ILead & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Lead.d.ts.map