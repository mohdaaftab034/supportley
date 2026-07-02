import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function resolveWorkspace(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function checkWorkspaceAccess(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function workspaceGuard(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=workspace.middleware.d.ts.map