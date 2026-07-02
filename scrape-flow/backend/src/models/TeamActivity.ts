import mongoose, { Schema, Document, Types } from "mongoose";

export interface ITeamActivity extends Document {
  workspaceId: Types.ObjectId;
  actor: {
    userId: Types.ObjectId;
    name: string;
    avatar?: string;
  };
  action: string;
  metadata: Record<string, any>;
  createdAt: Date;
}

const teamActivitySchema = new Schema<ITeamActivity>({
  workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  actor: {
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    name: String,
    avatar: String,
  },
  action: {
    type: String,
    enum: [
      "member_invited", "member_joined", "member_removed",
      "role_changed", "invitation_sent", "invitation_revoked",
      "conversation_assigned", "conversation_resolved",
      "status_changed",
    ],
  },
  metadata: { type: Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now },
});

teamActivitySchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 3600 });

export default mongoose.model<ITeamActivity>("TeamActivity", teamActivitySchema);
