"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateWorkspaceSchema = exports.createWorkspaceSchema = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const workspace_controller_1 = require("../controllers/workspace.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const workspace_middleware_1 = require("../middleware/workspace.middleware");
const roleGuard_middleware_1 = require("../middleware/roleGuard.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const router = (0, express_1.Router)();
exports.createWorkspaceSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(200),
});
exports.updateWorkspaceSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(200).optional(),
    logo: zod_1.z.string().optional(),
    website: zod_1.z.string().optional(),
    industry: zod_1.z.string().optional(),
    timezone: zod_1.z.string().optional(),
});
router.get("/", auth_middleware_1.authenticate, workspace_controller_1.getWorkspaces);
router.post("/", auth_middleware_1.authenticate, (0, validate_middleware_1.validate)(exports.createWorkspaceSchema), workspace_controller_1.createWorkspace);
router.get("/:slug", auth_middleware_1.authenticate, workspace_middleware_1.resolveWorkspace, workspace_middleware_1.checkWorkspaceAccess, workspace_controller_1.getWorkspace);
router.put("/:slug", auth_middleware_1.authenticate, workspace_middleware_1.resolveWorkspace, workspace_middleware_1.checkWorkspaceAccess, (0, roleGuard_middleware_1.requireRole)("owner", "admin"), (0, validate_middleware_1.validate)(exports.updateWorkspaceSchema), workspace_controller_1.updateWorkspace);
router.delete("/:slug", auth_middleware_1.authenticate, workspace_middleware_1.resolveWorkspace, (0, roleGuard_middleware_1.requireRole)("owner"), workspace_controller_1.deleteWorkspace);
router.get("/:slug/usage", auth_middleware_1.authenticate, workspace_middleware_1.resolveWorkspace, workspace_middleware_1.checkWorkspaceAccess, workspace_controller_1.getUsage);
exports.default = router;
//# sourceMappingURL=workspace.routes.js.map