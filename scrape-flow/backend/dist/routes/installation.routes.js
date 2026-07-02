"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const installation_controller_1 = require("../controllers/installation.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const workspace_middleware_1 = require("../middleware/workspace.middleware");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const router = (0, express_1.Router)({ mergeParams: true });
const wsAccess = [auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, workspace_middleware_1.resolveWorkspace, workspace_middleware_1.checkWorkspaceAccess];
router.get("/chatbots/:cId/installation/dev-requests", ...wsAccess, installation_controller_1.getDevRequests);
router.post("/chatbots/:cId/installation/verify", ...wsAccess, installation_controller_1.verifyInstallation);
exports.default = router;
//# sourceMappingURL=installation.routes.js.map