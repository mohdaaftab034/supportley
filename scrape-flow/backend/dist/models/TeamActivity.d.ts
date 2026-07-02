import mongoose, { Document, Types } from "mongoose";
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
declare const _default: mongoose.Model<ITeamActivity, {}, {}, {}, mongoose.Document<unknown, {}, ITeamActivity, {}, {}> & ITeamActivity & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=TeamActivity.d.ts.map