import mongoose, { Document, Types } from "mongoose";
export interface INotification extends Document {
    userId: Types.ObjectId;
    workspaceId: Types.ObjectId;
    type: "escalation" | "assignment" | "mention" | "system" | "billing";
    title: string;
    message: string;
    data?: Record<string, any>;
    isRead: boolean;
    createdAt: Date;
}
declare const _default: mongoose.Model<INotification, {}, {}, {}, mongoose.Document<unknown, {}, INotification, {}, {}> & INotification & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Notification.d.ts.map