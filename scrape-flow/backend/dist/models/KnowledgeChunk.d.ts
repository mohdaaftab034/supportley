import mongoose, { Document, Types } from "mongoose";
export interface IKnowledgeChunk extends Document {
    sourceId: Types.ObjectId;
    workspaceId: Types.ObjectId;
    chatbotId: Types.ObjectId;
    content: string;
    pageUrl?: string;
    pageTitle?: string;
    chunkIndex: number;
    keywords: string[];
    tokenCount: number;
    createdAt: Date;
}
declare const _default: mongoose.Model<IKnowledgeChunk, {}, {}, {}, mongoose.Document<unknown, {}, IKnowledgeChunk, {}, {}> & IKnowledgeChunk & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=KnowledgeChunk.d.ts.map