import mongoose, { Schema, Document, Types } from "mongoose";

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

const conversationSchema = new Schema<IConversation>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true },
    chatbotId: { type: Schema.Types.ObjectId, ref: "Chatbot", required: true },
    contactId: { type: Schema.Types.ObjectId, ref: "Contact", required: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
    status: {
      type: String,
      enum: ["open", "resolved", "pending", "spam"],
      default: "open",
      index: true,
    },
    priority: {
      type: String,
      enum: ["urgent", "high", "medium", "low"],
      default: "medium",
    },
    tags: [{ type: String }],
    source: { type: String, enum: ["widget", "api"], default: "widget" },
    isRead: { type: Boolean, default: false },
    autoReplyEnabled: { type: Boolean, default: true },
    aiSummary: { type: String },
    lastAIConfidence: { type: Number },
    wasEscalated: { type: Boolean, default: false },
    escalatedAt: { type: Date },
    csatScore: { type: Number, min: 1, max: 5 },
    csatSubmittedAt: { type: Date },
    messageCount: { type: Number, default: 0 },
    firstResponseAt: { type: Date },
    resolvedAt: { type: Date },
    sessionData: {
      userAgent: { type: String },
      ipCountry: { type: String },
      pageUrl: { type: String },
      referrer: { type: String },
    },
    lastMessage: { type: String, default: "" },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

conversationSchema.index({ workspaceId: 1, status: 1, lastMessageAt: -1 });
conversationSchema.index({ workspaceId: 1, createdAt: -1 });
conversationSchema.index({ contactId: 1 });
conversationSchema.index({ workspaceId: 1, assignedTo: 1 });
conversationSchema.index({ chatbotId: 1 });

export default mongoose.model<IConversation>("Conversation", conversationSchema);
