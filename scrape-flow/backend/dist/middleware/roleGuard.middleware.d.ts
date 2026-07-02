import { Response, NextFunction } from "express";
import { AuthRequest, Role } from "../types";
export declare function requireRole(...allowedRoles: Role[]): (req: AuthRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=roleGuard.middleware.d.ts.map