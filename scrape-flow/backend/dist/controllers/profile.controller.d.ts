import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function getProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function uploadAvatar(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function removeAvatar(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function resendVerification(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function changePassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=profile.controller.d.ts.map