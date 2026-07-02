import mongoose, { Schema, Document, Types } from "mongoose";

export interface IWorkspace extends Document {
  name: string;
  slug: string;
  logo?: string;
  color: string;
  description: string;
  website?: string;
  industry?: string;
  owner: Types.ObjectId;
  plan: "starter" | "pro" | "enterprise";
  planExpiresAt?: Date;
  usage: {
    conversationsThisMonth: number;
    conversationsResetAt: Date;
    paidTokensUsedThisMonth: number;
    paidTokensResetAt: Date;
    storageUsedMB: number;
    apiCallsThisMonth: number;
  };
  timezone: string;
  customDomain?: string;
  customDomainVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const workspaceSchema = new Schema<IWorkspace>(
  {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    logo: { type: String },
    color: { type: String, default: "#6366f1" },
    description: { type: String, maxlength: 200, default: '' },
    website: { type: String },
    industry: { type: String },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    plan: { type: String, enum: ["starter", "pro", "enterprise"], default: "starter" },
    planExpiresAt: { type: Date },
    usage: {
      conversationsThisMonth: { type: Number, default: 0 },
      conversationsResetAt: { type: Date, default: Date.now },
      paidTokensUsedThisMonth: { type: Number, default: 0 },
      paidTokensResetAt: { type: Date, default: Date.now },
      storageUsedMB: { type: Number, default: 0 },
      apiCallsThisMonth: { type: Number, default: 0 },
    },
    timezone: { type: String, default: "UTC" },
    customDomain: { type: String, default: null },
    customDomainVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

workspaceSchema.index({ owner: 1 });

export default mongoose.model<IWorkspace>("Workspace", workspaceSchema);
