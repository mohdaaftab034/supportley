import mongoose, { Schema, Document, Types } from "mongoose";
import crypto from "crypto";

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

const WebhookSchema = new Schema<IWebhook>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    url: { type: String, required: true },
    secret: { type: String, default: () => crypto.randomBytes(24).toString("hex"), select: false },
    events: {
      type: [String],
      enum: [
        "conversation.created", "conversation.resolved", "conversation.assigned",
        "message.received", "message.sent",
        "csat.submitted", "lead.captured",
        "team.member_joined",
      ],
      default: [],
    },
    isActive: { type: Boolean, default: true },
    lastTriggeredAt: { type: Date },
    lastStatus: { type: String, enum: ["success", "failed", null], default: null },
    failureCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model<IWebhook>("Webhook", WebhookSchema);
