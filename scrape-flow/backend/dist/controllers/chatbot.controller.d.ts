import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function getChatbots(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function createChatbot(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getChatbot(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateChatbot(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateAppearance(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateBehavior(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function deleteChatbot(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function regenerateId(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=chatbot.controller.d.ts.map