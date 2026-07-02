"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.widgetMessageSchema = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const widget_controller_1 = require("../controllers/widget.controller");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const widgetAuth_middleware_1 = require("../middleware/widgetAuth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const router = (0, express_1.Router)();
exports.widgetMessageSchema = zod_1.z.object({
    message: zod_1.z.string().min(1).max(5000),
    conversationId: zod_1.z.string().optional(),
    sessionId: zod_1.z.string().optional(),
    previewBehavior: zod_1.z.any().optional(),
});
router.get("/widget/:chatbotId/config", rateLimiter_middleware_1.widgetLimiter, widgetAuth_middleware_1.validateWidgetOrigin, widget_controller_1.getWidgetConfig);
router.post("/widget/:chatbotId/session", rateLimiter_middleware_1.widgetLimiter, widgetAuth_middleware_1.validateWidgetOrigin, widget_controller_1.createWidgetSession);
router.post("/widget/:chatbotId/message", rateLimiter_middleware_1.widgetLimiter, rateLimiter_middleware_1.widgetAILimiter, widgetAuth_middleware_1.validateWidgetOrigin, (0, validate_middleware_1.validate)(exports.widgetMessageSchema), widget_controller_1.sendWidgetMessage);
router.post("/widget/:chatbotId/lead", rateLimiter_middleware_1.widgetLimiter, widgetAuth_middleware_1.validateWidgetOrigin, widget_controller_1.submitLead);
router.post("/widget/:chatbotId/csat", rateLimiter_middleware_1.widgetLimiter, widgetAuth_middleware_1.validateWidgetOrigin, widget_controller_1.submitCSAT);
exports.default = router;
//# sourceMappingURL=widget.routes.js.map