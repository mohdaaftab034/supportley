import mongoose, { Schema, Document, Types } from "mongoose";

export interface IAnalyticsEvent extends Document {
  workspaceId: Types.ObjectId;
  chatbotId: Types.ObjectId;
  eventType: string;
  value?: number;
  metadata?: Record<string, any>;
  date: Date;
}

const analyticsEventSchema = new Schema<IAnalyticsEvent>({
  workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true },
  chatbotId: { type: Schema.Types.ObjectId, ref: "Chatbot", required: true },
  eventType: { type: String, required: true },
  value: { type: Number },
  metadata: { type: Schema.Types.Mixed },
  date: { type: Date, default: Date.now },
});

analyticsEventSchema.index({ workspaceId: 1, date: -1 });
analyticsEventSchema.index({ workspaceId: 1, eventType: 1, date: -1 });
analyticsEventSchema.index({ date: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

export default mongoose.model<IAnalyticsEvent>("AnalyticsEvent", analyticsEventSchema);
