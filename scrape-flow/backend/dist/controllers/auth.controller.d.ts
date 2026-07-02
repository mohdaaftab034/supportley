import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function register(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function login(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function logout(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function refreshToken(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function forgotPassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function resetPassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function verifyEmail(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=auth.controller.d.ts.map