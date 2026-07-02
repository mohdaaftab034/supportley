"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateKnowledgeSourceSchema = exports.articleSchema = exports.urlSourceSchema = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const knowledge_controller_1 = require("../controllers/knowledge.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const workspace_middleware_1 = require("../middleware/workspace.middleware");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const roleGuard_middleware_1 = require("../middleware/roleGuard.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const cloudinary_1 = require("../config/cloudinary");
const router = (0, express_1.Router)({ mergeParams: true });
const upload = (0, cloudinary_1.createUploader)("knowledge");
exports.urlSourceSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(200),
    url: zod_1.z.string().url(),
    crawlSettings: zod_1.z.object({
        maxDepth: zod_1.z.number().min(0).max(5).default(2),
        includePaths: zod_1.z.array(zod_1.z.string()).default([]),
        excludePaths: zod_1.z.array(zod_1.z.string()).default([]),
        autoSyncInterval: zod_1.z.number().default(0),
        respectRobots: zod_1.z.boolean().default(true),
    }).optional(),
});
exports.articleSchema = zod_1.z.object({
    title: zod_1.z.string().min(1).max(500),
    content: zod_1.z.string().min(10),
});
exports.updateKnowledgeSourceSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(200).optional(),
    url: zod_1.z.string().url().optional(),
    crawlSettings: zod_1.z.object({
        maxDepth: zod_1.z.number().min(0).max(5).optional(),
        includePaths: zod_1.z.array(zod_1.z.string()).optional(),
        excludePaths: zod_1.z.array(zod_1.z.string()).optional(),
        autoSyncInterval: zod_1.z.number().optional(),
        respectRobots: zod_1.z.boolean().optional(),
    }).optional(),
});
const wsAccess = [auth_middleware_1.authenticate, workspace_middleware_1.resolveWorkspace, workspace_middleware_1.checkWorkspaceAccess];
const wsAccessAdmin = [auth_middleware_1.authenticate, workspace_middleware_1.resolveWorkspace, workspace_middleware_1.checkWorkspaceAccess, rateLimiter_middleware_1.knowledgeLimiter, (0, roleGuard_middleware_1.requireRole)("owner", "admin")];
router.get("/", ...wsAccess, knowledge_controller_1.getKnowledgeSources);
router.post("/url", ...wsAccessAdmin, (0, validate_middleware_1.validate)(exports.urlSourceSchema), knowledge_controller_1.addUrlSource);
router.post("/upload", ...wsAccessAdmin, upload.single("file"), knowledge_controller_1.uploadFile);
router.post("/article", ...wsAccessAdmin, (0, validate_middleware_1.validate)(exports.articleSchema), knowledge_controller_1.addArticle);
router.post("/notion", ...wsAccessAdmin, knowledge_controller_1.addNotionSource);
router.post("/gdoc", ...wsAccessAdmin, knowledge_controller_1.addGoogleDocSource);
router.post("/api-endpoint", ...wsAccessAdmin, knowledge_controller_1.addApiEndpointSource);
router.get("/:sId", ...wsAccess, knowledge_controller_1.getKnowledgeSource);
router.put("/:sId", ...wsAccessAdmin, (0, validate_middleware_1.validate)(exports.updateKnowledgeSourceSchema), knowledge_controller_1.updateKnowledgeSource);
router.delete("/:sId", ...wsAccessAdmin, knowledge_controller_1.deleteKnowledgeSource);
router.post("/:sId/sync", ...wsAccessAdmin, knowledge_controller_1.syncKnowledgeSource);
router.post("/test", ...wsAccess, knowledge_controller_1.testKnowledge);
exports.default = router;
//# sourceMappingURL=knowledge.routes.js.map