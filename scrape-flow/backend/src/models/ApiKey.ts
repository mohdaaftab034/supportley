import mongoose, { Schema, Document, Types } from "mongoose";
import crypto from "crypto";

export interface IApiKey extends Document {
  workspaceId: Types.ObjectId;
  createdBy: Types.ObjectId;
  name: string;
  type: "production" | "test";
  keyHash: string;
  keyPrefix: string;
  permissions: string[];
  lastUsedAt?: Date;
  expiresAt?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const apiKeySchema = new Schema<IApiKey>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ["production", "test"], default: "test" },
    keyHash: { type: String, required: true, select: false },
    keyPrefix: { type: String, required: true },
    permissions: {
      type: [String],
      enum: ["read:conversations", "write:conversations", "read:analytics", "manage:chatbot"],
      default: ["read:conversations"],
    },
    lastUsedAt: { type: Date },
    expiresAt: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

apiKeySchema.index({ workspaceId: 1, isActive: 1 });

export default mongoose.model<IApiKey>("ApiKey", apiKeySchema);

export function generateApiKey(type: "production" | "test"): { rawKey: string; hash: string; prefix: string } {
  const randomPart = crypto.randomBytes(24).toString("base64url");
  const prefix = type === "production" ? "sk_sd_prod_" : "sk_sd_test_";
  const rawKey = `${prefix}${randomPart}`;
  const hash = crypto.createHash("sha256").update(rawKey).digest("hex");
  const displayPrefix = `${prefix}${randomPart.slice(0, 6)}`;
  return { rawKey, hash, prefix: displayPrefix };
}
