import { Response, NextFunction } from "express";
import { AuthRequest, Role } from "../types";
import { sendError } from "../utils/apiResponse";

const roleHierarchy: Record<Role, number> = {
  viewer: 1,
  agent: 2,
  manager: 3,
  admin: 4,
  owner: 5,
};

export function requireRole(...allowedRoles: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const userRole = (req.memberRole || req.user?.role) as Role;

    if (!userRole) {
      sendError(res, "Role information missing", 403);
      return;
    }

    const userLevel = roleHierarchy[userRole] ?? 0;
    const hasAccess = allowedRoles.some(
      (role) => userLevel >= roleHierarchy[role]
    );

    if (!hasAccess) {
      sendError(res, `This action requires ${allowedRoles.join(" or ")} role`, 403);
      return;
    }

    next();
  };
}
