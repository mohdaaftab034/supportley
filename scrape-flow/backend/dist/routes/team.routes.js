"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middleware/auth.middleware");
const workspace_middleware_1 = require("../middleware/workspace.middleware");
const roleGuard_middleware_1 = require("../middleware/roleGuard.middleware");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const team = __importStar(require("../controllers/team.controller"));
const router = (0, express_1.Router)({ mergeParams: true });
router.use(auth_middleware_1.authenticate, workspace_middleware_1.workspaceGuard);
// ── Self status (must be before :memberId) ──────────────────
router.put("/me/status", rateLimiter_middleware_1.dashboardLimiter, team.updateMyStatus);
// ── Invitations (must be before :memberId) ──────────────────
router.post("/invitations", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.authLimiter, team.sendInvitation);
router.get("/invitations", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, team.getInvitations);
router.post("/invitations/:inviteId/resend", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.authLimiter, team.resendInvitation);
router.delete("/invitations/:inviteId", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, team.revokeInvitation);
router.post("/invitations/:token/accept", rateLimiter_middleware_1.authLimiter, team.acceptInvitation);
// ── Activity log (must be before :memberId) ─────────────────
router.get("/activity", rateLimiter_middleware_1.dashboardLimiter, team.getActivityLog);
// ── Members ──────────────────────────────────────────────────
router.get("/", rateLimiter_middleware_1.dashboardLimiter, team.getMembers);
router.get("/:memberId", rateLimiter_middleware_1.dashboardLimiter, team.getMember);
router.put("/:memberId/role", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, team.updateRole);
router.delete("/:memberId", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, team.removeMember);
router.get("/:memberId/stats", rateLimiter_middleware_1.dashboardLimiter, team.getMemberStats);
router.get("/:memberId/conversations", rateLimiter_middleware_1.dashboardLimiter, team.getMemberConversations);
exports.default = router;
//# sourceMappingURL=team.routes.js.map