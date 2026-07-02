import mongoose, { Schema, Document, Types } from "mongoose";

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

const knowledgeChunkSchema = new Schema<IKnowledgeChunk>(
  {
    sourceId: { type: Schema.Types.ObjectId, ref: "KnowledgeSource", required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true },
    chatbotId: { type: Schema.Types.ObjectId, ref: "Chatbot", required: true },
    content: { type: String, required: true },
    pageUrl: { type: String },
    pageTitle: { type: String },
    chunkIndex: { type: Number, required: true },
    keywords: [{ type: String }],
    tokenCount: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

knowledgeChunkSchema.index({ chatbotId: 1, _id: 1 });
knowledgeChunkSchema.index({ sourceId: 1 });
knowledgeChunkSchema.index(
  { content: "text", keywords: "text" },
  { weights: { keywords: 10, content: 1 } }
);

export default mongoose.model<IKnowledgeChunk>("KnowledgeChunk", knowledgeChunkSchema);
