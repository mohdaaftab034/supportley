"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMessageSchema = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const conversation_controller_1 = require("../controllers/conversation.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const router = (0, express_1.Router)({ mergeParams: true });
exports.sendMessageSchema = zod_1.z.object({
    content: zod_1.z.string().min(1).max(10000),
    type: zod_1.z.enum(["text", "image", "file"]).optional(),
});
router.get("/", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, conversation_controller_1.getConversations);
router.get("/:id", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, conversation_controller_1.getConversation);
router.put("/:id/status", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, conversation_controller_1.updateStatus);
router.put("/:id/assign", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, conversation_controller_1.assignConversation);
router.put("/:id/auto-reply", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, conversation_controller_1.toggleAutoReply);
router.post("/:id/tags", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, conversation_controller_1.addTags);
router.delete("/:id/tags/:tag", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, conversation_controller_1.removeTag);
router.get("/:id/messages", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, conversation_controller_1.getMessages);
router.post("/:id/messages", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, (0, validate_middleware_1.validate)(exports.sendMessageSchema), conversation_controller_1.sendMessage);
router.put("/:id/snooze", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, conversation_controller_1.snoozeConversation);
router.get("/:id/export", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, conversation_controller_1.exportTranscript);
router.post("/:id/send-csat", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, conversation_controller_1.sendCsat);
router.delete("/:id", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, conversation_controller_1.deleteConversation);
router.post("/:id/ai-suggest", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, conversation_controller_1.aiSuggest);
exports.default = router;
//# sourceMappingURL=conversation.routes.js.map