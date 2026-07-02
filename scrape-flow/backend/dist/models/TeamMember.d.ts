import mongoose, { Document, Types } from "mongoose";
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
declare const _default: mongoose.Model<ITeamMember, {}, {}, {}, mongoose.Document<unknown, {}, ITeamMember, {}, {}> & ITeamMember & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=TeamMember.d.ts.map