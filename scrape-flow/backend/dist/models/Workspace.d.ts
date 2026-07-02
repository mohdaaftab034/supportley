import mongoose, { Document, Types } from "mongoose";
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
declare const _default: mongoose.Model<IWorkspace, {}, {}, {}, mongoose.Document<unknown, {}, IWorkspace, {}, {}> & IWorkspace & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Workspace.d.ts.map