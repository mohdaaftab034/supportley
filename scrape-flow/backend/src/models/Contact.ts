import mongoose, { Schema, Document, Types } from "mongoose";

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

const contactSchema = new Schema<IContact>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    avatar: { type: String },
    location: { type: String },
    isOnline: { type: Boolean, default: false },
    lastSeenAt: { type: Date },
    tags: [{ type: String }],
    customFields: { type: Schema.Types.Mixed, default: {} },
    totalConversations: { type: Number, default: 0 },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

contactSchema.index({ workspaceId: 1, email: 1 });
contactSchema.index({ workspaceId: 1, name: 1 });

export default mongoose.model<IContact>("Contact", contactSchema);
