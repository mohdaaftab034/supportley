import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function deleteAllConversations(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function resetChatbot(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function transferOwnership(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function deleteWorkspace(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=dangerZone.controller.d.ts.map