import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function getConversations(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getConversation(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function toggleAutoReply(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function assignConversation(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function addTags(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function removeTag(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getMessages(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function sendMessage(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function snoozeConversation(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function exportTranscript(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function sendCsat(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function deleteConversation(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function aiSuggest(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=conversation.controller.d.ts.map