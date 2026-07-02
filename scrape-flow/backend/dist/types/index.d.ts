import { Request } from "express";
export interface AuthPayload {
    userId: string;
    workspaceId?: string;
    role?: string;
}
export interface AuthRequest extends Request {
    user?: AuthPayload;
    workspace?: any;
    memberRole?: Role;
    chatbot?: any;
    isDevMode?: boolean;
    validatedBody?: any;
    validatedQuery?: any;
    validatedParams?: any;
}
export interface PaginationQuery {
    page?: string;
    limit?: string;
    sort?: string;
}
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
    meta?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export type Plan = "starter" | "pro" | "enterprise";
export type Role = "owner" | "admin" | "manager" | "agent" | "viewer";
export type ConversationStatus = "open" | "resolved" | "pending" | "spam";
export type MessageSender = "user" | "bot" | "agent";
export type KnowledgeSourceType = "website" | "pdf" | "docx" | "txt" | "csv" | "md" | "article" | "api" | "notion" | "googleDoc";
export type AnalyticsEventType = "conversation_started" | "conversation_resolved" | "message_sent" | "escalated" | "lead_captured" | "csat_submitted" | "widget_opened";
//# sourceMappingURL=index.d.ts.map