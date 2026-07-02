import { Router } from "express";
import { getDevRequests, verifyInstallation } from "../controllers/installation.controller";
import { authenticate } from "../middleware/auth.middleware";
import { resolveWorkspace, checkWorkspaceAccess } from "../middleware/workspace.middleware";
import { dashboardLimiter } from "../middleware/rateLimiter.middleware";

const router = Router({ mergeParams: true });

const wsAccess = [authenticate, dashboardLimiter, resolveWorkspace, checkWorkspaceAccess];

router.get("/chatbots/:cId/installation/dev-requests", ...wsAccess, getDevRequests);
router.post("/chatbots/:cId/installation/verify", ...wsAccess, verifyInstallation);

export default router;
