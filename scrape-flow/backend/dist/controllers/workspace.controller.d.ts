import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function getWorkspaces(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function createWorkspace(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getWorkspace(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateWorkspace(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function deleteWorkspace(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getUsage(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=workspace.controller.d.ts.map