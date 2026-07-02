import mongoose, { Document, Types } from "mongoose";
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
declare const _default: mongoose.Model<IInvitation, {}, {}, {}, mongoose.Document<unknown, {}, IInvitation, {}, {}> & IInvitation & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Invitation.d.ts.map