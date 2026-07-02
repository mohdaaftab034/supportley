import mongoose, { Schema, Document, Types } from "mongoose";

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

const leadSchema = new Schema<ILead>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true },
    chatbotId: { type: Schema.Types.ObjectId, ref: "Chatbot", required: true },
    conversationId: { type: Schema.Types.ObjectId, ref: "Conversation" },
    name: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    customFields: { type: Schema.Types.Mixed, default: {} },
    source: { type: String, enum: ["widget", "api"], default: "widget" },
    status: {
      type: String,
      enum: ["new", "contacted", "qualified", "lost"],
      default: "new",
    },
    notes: { type: String },
  },
  { timestamps: true }
);

leadSchema.index({ workspaceId: 1, status: 1 });
leadSchema.index({ chatbotId: 1 });

export default mongoose.model<ILead>("Lead", leadSchema);
