import mongoose, { Document, Types } from "mongoose";
export interface IKnowledgeSource extends Document {
    workspaceId: Types.ObjectId;
    chatbotId: Types.ObjectId;
    type: "website" | "pdf" | "docx" | "txt" | "csv" | "md" | "article" | "api" | "notion" | "googleDoc";
    name: string;
    url?: string;
    crawlSettings?: {
        maxDepth: number;
        includePaths: string[];
        excludePaths: string[];
        autoSyncInterval: number;
        respectRobots: boolean;
    };
    notionConfig?: {
        integrationToken: string;
        pageIds: string[];
        databaseId?: string;
    };
    googleDocConfig?: {
        docId: string;
        accessToken?: string;
    };
    apiConfig?: {
        method: "GET" | "POST";
        url: string;
        headers?: Record<string, string>;
        body?: string;
        responseJsonPath?: string;
        syncIntervalMinutes: number;
    };
    status: "pending" | "processing" | "active" | "error" | "draft";
    errorMessage?: string;
    chunksCount: number;
    tokenCount: number;
    sizeBytes: number;
    pagesIndexed: number;
    lastSyncedAt?: Date;
    nextSyncAt?: Date;
    articleContent?: string;
    articleTitle?: string;
    storagePath?: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IKnowledgeSource, {}, {}, {}, mongoose.Document<unknown, {}, IKnowledgeSource, {}, {}> & IKnowledgeSource & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=KnowledgeSource.d.ts.map