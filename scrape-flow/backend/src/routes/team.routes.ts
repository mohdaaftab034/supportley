import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { workspaceGuard } from "../middleware/workspace.middleware";
import { requireRole } from "../middleware/roleGuard.middleware";
import { dashboardLimiter, authLimiter } from "../middleware/rateLimiter.middleware";
import * as team from "../controllers/team.controller";

const router = Router({ mergeParams: true });

router.use(authenticate, workspaceGuard);

// ── Self status (must be before :memberId) ──────────────────
router.put("/me/status", dashboardLimiter, team.updateMyStatus);

// ── Invitations (must be before :memberId) ──────────────────
router.post(
  "/invitations",
  requireRole("owner", "admin"),
  authLimiter,
  team.sendInvitation,
);

router.get(
  "/invitations",
  requireRole("owner", "admin"),
  dashboardLimiter,
  team.getInvitations,
);

router.post(
  "/invitations/:inviteId/resend",
  requireRole("owner", "admin"),
  authLimiter,
  team.resendInvitation,
);

router.delete(
  "/invitations/:inviteId",
  requireRole("owner", "admin"),
  dashboardLimiter,
  team.revokeInvitation,
);

router.post(
  "/invitations/:token/accept",
  authLimiter,
  team.acceptInvitation,
);

// ── Activity log (must be before :memberId) ─────────────────
router.get("/activity", dashboardLimiter, team.getActivityLog);

// ── Members ──────────────────────────────────────────────────
router.get("/", dashboardLimiter, team.getMembers);

router.get("/:memberId", dashboardLimiter, team.getMember);

router.put(
  "/:memberId/role",
  requireRole("owner", "admin"),
  dashboardLimiter,
  team.updateRole,
);

router.delete(
  "/:memberId",
  requireRole("owner", "admin"),
  dashboardLimiter,
  team.removeMember,
);

router.get("/:memberId/stats", dashboardLimiter, team.getMemberStats);

router.get(
  "/:memberId/conversations",
  dashboardLimiter,
  team.getMemberConversations,
);

export default router;
