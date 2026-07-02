import { Router } from "express";
import { z } from "zod";
import { getWorkspaces, createWorkspace, getWorkspace, updateWorkspace, deleteWorkspace, getUsage } from "../controllers/workspace.controller";
import { authenticate } from "../middleware/auth.middleware";
import { resolveWorkspace, checkWorkspaceAccess } from "../middleware/workspace.middleware";
import { requireRole } from "../middleware/roleGuard.middleware";
import { validate } from "../middleware/validate.middleware";

const router = Router();

export const createWorkspaceSchema = z.object({
  name: z.string().min(2).max(200),
});

export const updateWorkspaceSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  logo: z.string().optional(),
  website: z.string().optional(),
  industry: z.string().optional(),
  timezone: z.string().optional(),
});

router.get("/", authenticate, getWorkspaces);
router.post("/", authenticate, validate(createWorkspaceSchema), createWorkspace);
router.get("/:slug", authenticate, resolveWorkspace, checkWorkspaceAccess, getWorkspace);
router.put("/:slug", authenticate, resolveWorkspace, checkWorkspaceAccess, requireRole("owner", "admin"), validate(updateWorkspaceSchema), updateWorkspace);
router.delete("/:slug", authenticate, resolveWorkspace, requireRole("owner"), deleteWorkspace);
router.get("/:slug/usage", authenticate, resolveWorkspace, checkWorkspaceAccess, getUsage);

export default router;
