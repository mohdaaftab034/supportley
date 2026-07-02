import mongoose, { Document, Types } from "mongoose";
export interface IWebhook extends Document {
    workspaceId: Types.ObjectId;
    createdBy: Types.ObjectId;
    url: string;
    secret: string;
    events: string[];
    isActive: boolean;
    lastTriggeredAt?: Date;
    lastStatus: "success" | "failed" | null;
    failureCount: number;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IWebhook, {}, {}, {}, mongoose.Document<unknown, {}, IWebhook, {}, {}> & IWebhook & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Webhook.d.ts.map