import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function getPreferences(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updatePreferences(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function sendTestPush(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=notifications.controller.d.ts.map