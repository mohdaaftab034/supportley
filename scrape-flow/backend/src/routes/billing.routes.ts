import { Router } from "express";
import { getBilling, getInvoices, updatePlan } from "../controllers/billing.controller";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/roleGuard.middleware";

const router = Router({ mergeParams: true });

router.get("/", authenticate, requireRole("owner", "admin"), getBilling);
router.get("/invoices", authenticate, requireRole("owner", "admin"), getInvoices);
router.put("/plan", authenticate, requireRole("owner"), updatePlan);

export default router;
