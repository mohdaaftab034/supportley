import mongoose, { Schema, Document, Types } from "mongoose";
import crypto from "crypto";

export interface IInvitation extends Document {
  workspaceId: Types.ObjectId;
  invitedBy: Types.ObjectId;
  email: string;
  role: "admin" | "manager" | "agent" | "viewer";
  token: string;
  status: "pending" | "accepted" | "expired" | "revoked";
  expiresAt: Date;
  acceptedAt?: Date;
  personalMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const invitationSchema = new Schema<IInvitation>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true },
    invitedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    email: { type: String, required: true, lowercase: true },
    role: {
      type: String,
      enum: ["admin", "manager", "agent", "viewer"],
      default: "agent",
    },
    token: {
      type: String,
      default: () => crypto.randomBytes(32).toString("hex"),
      unique: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "expired", "revoked"],
      default: "pending",
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      index: { expireAfterSeconds: 0 },
    },
    acceptedAt: { type: Date },
    personalMessage: { type: String },
  },
  { timestamps: true }
);

invitationSchema.index({ workspaceId: 1, email: 1, status: 1 });

export default mongoose.model<IInvitation>("Invitation", invitationSchema);
