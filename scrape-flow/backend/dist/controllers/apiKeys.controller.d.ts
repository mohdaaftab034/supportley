import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function getApiKeys(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function createApiKey(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function revokeApiKey(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getWebhooks(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function createWebhook(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateWebhook(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function deleteWebhook(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function testWebhook(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=apiKeys.controller.d.ts.map