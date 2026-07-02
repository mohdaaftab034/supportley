import mongoose, { Schema, Document, Types } from "mongoose";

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
  attachments: { url: string; name: string; type: string; size: number }[];
  reactions: { emoji: string; userId: Types.ObjectId }[];
  status: "sent" | "delivered" | "read";
  createdAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true },
    content: { type: String, required: true },
    type: { type: String, enum: ["text", "image", "file", "system"], default: "text" },
    sender: { type: String, enum: ["user", "bot", "agent"], required: true },
    senderName: { type: String, required: true },
    senderAvatar: { type: String },
    senderId: { type: Schema.Types.ObjectId },
    isPrivateNote: { type: Boolean, default: false },
    aiModel: { type: String },
    aiTokensUsed: { type: Number },
    aiConfidence: { type: Number },
    sourcesUsed: [{ type: String }],
    attachments: [
      {
        url: { type: String, required: true },
        name: { type: String, required: true },
        type: { type: String, required: true },
        size: { type: Number, required: true },
      },
    ],
    reactions: [
      {
        emoji: { type: String, required: true },
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      },
    ],
    status: { type: String, enum: ["sent", "delivered", "read"], default: "sent" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

messageSchema.index({ conversationId: 1, createdAt: 1 });
messageSchema.index({ workspaceId: 1, createdAt: -1 });
messageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2 * 365 * 24 * 60 * 60 });

export default mongoose.model<IMessage>("Message", messageSchema);
