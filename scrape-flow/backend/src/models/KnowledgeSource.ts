import mongoose, { Schema, Document, Types } from "mongoose";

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

const knowledgeSourceSchema = new Schema<IKnowledgeSource>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true },
    chatbotId: { type: Schema.Types.ObjectId, ref: "Chatbot", required: true, index: true },
    type: {
      type: String,
      enum: ["website", "pdf", "docx", "txt", "csv", "md", "article", "api", "notion", "googleDoc"],
      required: true,
    },
    name: { type: String, required: true, trim: true },
    url: { type: String },
    crawlSettings: {
      maxDepth: { type: Number, default: 2 },
      includePaths: [{ type: String }],
      excludePaths: [{ type: String }],
      autoSyncInterval: { type: Number, default: 0 },
      respectRobots: { type: Boolean, default: true },
    },
    notionConfig: {
      integrationToken: { type: String },
      pageIds: [{ type: String }],
      databaseId: { type: String },
    },
    googleDocConfig: {
      docId: { type: String },
      accessToken: { type: String },
    },
    apiConfig: {
      method: { type: String, enum: ["GET", "POST"], default: "GET" },
      url: { type: String },
      headers: { type: Schema.Types.Mixed },
      body: { type: String },
      responseJsonPath: { type: String },
      syncIntervalMinutes: { type: Number, default: 60 },
    },
    status: {
      type: String,
      enum: ["pending", "processing", "active", "error", "draft"],
      default: "draft",
    },
    errorMessage: { type: String },
    chunksCount: { type: Number, default: 0 },
    tokenCount: { type: Number, default: 0 },
    sizeBytes: { type: Number, default: 0 },
    pagesIndexed: { type: Number, default: 0 },
    lastSyncedAt: { type: Date },
    nextSyncAt: { type: Date },
    articleContent: { type: String },
    articleTitle: { type: String },
    storagePath: { type: String },
  },
  { timestamps: true }
);

knowledgeSourceSchema.index({ chatbotId: 1, status: 1 });

export default mongoose.model<IKnowledgeSource>("KnowledgeSource", knowledgeSourceSchema);
