import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function getIdentity(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateIdentity(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function uploadLogo(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function removeLogo(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateCustomDomain(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function verifyCustomDomain(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=workspaceSettings.controller.d.ts.map