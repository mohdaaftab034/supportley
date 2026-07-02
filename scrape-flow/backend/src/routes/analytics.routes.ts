import { Router } from "express";
import { getAnalyticsData } from "../controllers/analytics.controller";
import { authenticate } from "../middleware/auth.middleware";
import { dashboardLimiter } from "../middleware/rateLimiter.middleware";

const router = Router({ mergeParams: true });

router.get("/", authenticate, dashboardLimiter, getAnalyticsData);

export default router;
