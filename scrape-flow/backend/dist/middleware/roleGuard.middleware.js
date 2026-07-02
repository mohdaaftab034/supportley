"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = requireRole;
const apiResponse_1 = require("../utils/apiResponse");
const roleHierarchy = {
    viewer: 1,
    agent: 2,
    manager: 3,
    admin: 4,
    owner: 5,
};
function requireRole(...allowedRoles) {
    return (req, res, next) => {
        const userRole = (req.memberRole || req.user?.role);
        if (!userRole) {
            (0, apiResponse_1.sendError)(res, "Role information missing", 403);
            return;
        }
        const userLevel = roleHierarchy[userRole] ?? 0;
        const hasAccess = allowedRoles.some((role) => userLevel >= roleHierarchy[role]);
        if (!hasAccess) {
            (0, apiResponse_1.sendError)(res, `This action requires ${allowedRoles.join(" or ")} role`, 403);
            return;
        }
        next();
    };
}
//# sourceMappingURL=roleGuard.middleware.js.map