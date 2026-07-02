import { Router } from "express";
import { z } from "zod";
import {
  getKnowledgeSources,
  addUrlSource,
  uploadFile,
  addArticle,
  addNotionSource,
  addGoogleDocSource,
  addApiEndpointSource,
  getKnowledgeSource,
  updateKnowledgeSource,
  deleteKnowledgeSource,
  syncKnowledgeSource,
  testKnowledge,
} from "../controllers/knowledge.controller";
import { authenticate } from "../middleware/auth.middleware";
import { resolveWorkspace, checkWorkspaceAccess } from "../middleware/workspace.middleware";
import { knowledgeLimiter } from "../middleware/rateLimiter.middleware";
import { requireRole } from "../middleware/roleGuard.middleware";
import { validate } from "../middleware/validate.middleware";
import { createUploader } from "../config/cloudinary";

const router = Router({ mergeParams: true });

const upload = createUploader("knowledge");

export const urlSourceSchema = z.object({
  name: z.string().min(1).max(200),
  url: z.string().url(),
  crawlSettings: z.object({
    maxDepth: z.number().min(0).max(5).default(2),
    includePaths: z.array(z.string()).default([]),
    excludePaths: z.array(z.string()).default([]),
    autoSyncInterval: z.number().default(0),
    respectRobots: z.boolean().default(true),
  }).optional(),
});

export const articleSchema = z.object({
  title: z.string().min(1).max(500),
  content: z.string().min(10),
});

export const updateKnowledgeSourceSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  url: z.string().url().optional(),
  crawlSettings: z.object({
    maxDepth: z.number().min(0).max(5).optional(),
    includePaths: z.array(z.string()).optional(),
    excludePaths: z.array(z.string()).optional(),
    autoSyncInterval: z.number().optional(),
    respectRobots: z.boolean().optional(),
  }).optional(),
});

const wsAccess = [authenticate, resolveWorkspace, checkWorkspaceAccess];
const wsAccessAdmin = [authenticate, resolveWorkspace, checkWorkspaceAccess, knowledgeLimiter, requireRole("owner", "admin")];

router.get("/", ...wsAccess, getKnowledgeSources);
router.post("/url", ...wsAccessAdmin, validate(urlSourceSchema), addUrlSource);
router.post("/upload", ...wsAccessAdmin, upload.single("file"), uploadFile);
router.post("/article", ...wsAccessAdmin, validate(articleSchema), addArticle);
router.post("/notion", ...wsAccessAdmin, addNotionSource);
router.post("/gdoc", ...wsAccessAdmin, addGoogleDocSource);
router.post("/api-endpoint", ...wsAccessAdmin, addApiEndpointSource);
router.get("/:sId", ...wsAccess, getKnowledgeSource);
router.put("/:sId", ...wsAccessAdmin, validate(updateKnowledgeSourceSchema), updateKnowledgeSource);
router.delete("/:sId", ...wsAccessAdmin, deleteKnowledgeSource);
router.post("/:sId/sync", ...wsAccessAdmin, syncKnowledgeSource);
router.post("/test", ...wsAccess, testKnowledge);

export default router;
