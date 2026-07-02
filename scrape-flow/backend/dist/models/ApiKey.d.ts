import mongoose, { Document, Types } from "mongoose";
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
declare const _default: mongoose.Model<IApiKey, {}, {}, {}, mongoose.Document<unknown, {}, IApiKey, {}, {}> & IApiKey & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
export declare function generateApiKey(type: "production" | "test"): {
    rawKey: string;
    hash: string;
    prefix: string;
};
//# sourceMappingURL=ApiKey.d.ts.map