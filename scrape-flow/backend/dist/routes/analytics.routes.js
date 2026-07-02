"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const analytics_controller_1 = require("../controllers/analytics.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const router = (0, express_1.Router)({ mergeParams: true });
router.get("/", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, analytics_controller_1.getAnalyticsData);
exports.default = router;
//# sourceMappingURL=analytics.routes.js.map