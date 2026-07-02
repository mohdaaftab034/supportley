import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function getMembers(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getMember(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateRole(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function removeMember(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateMyStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function sendInvitation(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getInvitations(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function resendInvitation(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function revokeInvitation(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function acceptInvitation(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getActivityLog(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getMemberStats(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getMemberConversations(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=team.controller.d.ts.map