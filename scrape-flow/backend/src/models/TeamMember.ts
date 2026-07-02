import mongoose, { Schema, Document, Types } from "mongoose";

export interface ITeamMember extends Document {
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  role: "owner" | "admin" | "manager" | "agent" | "viewer";
  status: "online" | "away" | "offline";
  lastSeenAt?: Date;
  stats: {
    conversationsResolved: number;
    conversationsAssigned: number;
    avgResponseTimeMs: number;
    avgCsatScore: number;
    messagesThisMonth: number;
  };
  invitedBy?: Types.ObjectId;
  joinedAt: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const teamMemberSchema = new Schema<ITeamMember>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: {
      type: String,
      enum: ["owner", "admin", "manager", "agent", "viewer"],
      default: "agent",
    },
    status: {
      type: String,
      enum: ["online", "away", "offline"],
      default: "offline",
    },
    lastSeenAt: { type: Date },
    stats: {
      conversationsResolved: { type: Number, default: 0 },
      conversationsAssigned: { type: Number, default: 0 },
      avgResponseTimeMs: { type: Number, default: 0 },
      avgCsatScore: { type: Number, default: 0 },
      messagesThisMonth: { type: Number, default: 0 },
    },
    invitedBy: { type: Schema.Types.ObjectId, ref: "User" },
    joinedAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

teamMemberSchema.index({ workspaceId: 1, userId: 1 }, { unique: true });
teamMemberSchema.index({ workspaceId: 1, role: 1 });

export default mongoose.model<ITeamMember>("TeamMember", teamMemberSchema);
