import mongoose, { Document, Types } from "mongoose";
export interface IAnalyticsEvent extends Document {
    workspaceId: Types.ObjectId;
    chatbotId: Types.ObjectId;
    eventType: string;
    value?: number;
    metadata?: Record<string, any>;
    date: Date;
}
declare const _default: mongoose.Model<IAnalyticsEvent, {}, {}, {}, mongoose.Document<unknown, {}, IAnalyticsEvent, {}, {}> & IAnalyticsEvent & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=AnalyticsEvent.d.ts.map