"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const billing_controller_1 = require("../controllers/billing.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const roleGuard_middleware_1 = require("../middleware/roleGuard.middleware");
const router = (0, express_1.Router)({ mergeParams: true });
router.get("/", auth_middleware_1.authenticate, (0, roleGuard_middleware_1.requireRole)("owner", "admin"), billing_controller_1.getBilling);
router.get("/invoices", auth_middleware_1.authenticate, (0, roleGuard_middleware_1.requireRole)("owner", "admin"), billing_controller_1.getInvoices);
router.put("/plan", auth_middleware_1.authenticate, (0, roleGuard_middleware_1.requireRole)("owner"), billing_controller_1.updatePlan);
exports.default = router;
//# sourceMappingURL=billing.routes.js.map