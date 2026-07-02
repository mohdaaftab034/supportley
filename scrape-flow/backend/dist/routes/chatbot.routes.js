"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateChatbotSchema = exports.createChatbotSchema = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const chatbot_controller_1 = require("../controllers/chatbot.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const workspace_middleware_1 = require("../middleware/workspace.middleware");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const roleGuard_middleware_1 = require("../middleware/roleGuard.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const router = (0, express_1.Router)({ mergeParams: true });
exports.createChatbotSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(100),
});
exports.updateChatbotSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(100).optional(),
    isActive: zod_1.z.boolean().optional(),
    allowedDomains: zod_1.z.array(zod_1.z.string()).optional(),
});
const appearanceSchema = zod_1.z.object({
    primaryColor: zod_1.z.string().optional(),
    accentColor: zod_1.z.string().optional(),
    bgColor: zod_1.z.string().optional(),
    textColor: zod_1.z.string().optional(),
    userBubbleColor: zod_1.z.string().optional(),
    userBubbleTextColor: zod_1.z.string().optional(),
    botBubbleColor: zod_1.z.string().optional(),
    headerBgColor: zod_1.z.string().optional(),
    headerTextColor: zod_1.z.string().optional(),
    launcherIconColor: zod_1.z.string().optional(),
    messagesBgColor: zod_1.z.string().optional(),
    inputBgColor: zod_1.z.string().optional(),
    inputBorderColor: zod_1.z.string().optional(),
    inputPlaceholderColor: zod_1.z.string().optional(),
    sendBtnIconColor: zod_1.z.string().optional(),
    footerBorderColor: zod_1.z.string().optional(),
    poweredByTextColor: zod_1.z.string().optional(),
    typingIndicatorColor: zod_1.z.string().optional(),
    scrollbarColor: zod_1.z.string().optional(),
    shape: zod_1.z.enum(["square", "rounded", "pill"]).optional(),
    launcherSize: zod_1.z.number().optional(),
    windowWidth: zod_1.z.number().optional(),
    windowHeight: zod_1.z.number().optional(),
    messageRadius: zod_1.z.number().optional(),
    fontFamily: zod_1.z.string().optional(),
    fontSize: zod_1.z.number().optional(),
    position: zod_1.z.enum(["bottom-right", "bottom-left"]).optional(),
    offsetX: zod_1.z.number().optional(),
    offsetY: zod_1.z.number().optional(),
    zIndex: zod_1.z.number().optional(),
    botName: zod_1.z.string().optional(),
    botAvatar: zod_1.z.string().optional(),
    onlineStatus: zod_1.z.string().optional(),
    theme: zod_1.z.string().optional(),
    welcomeMessage: zod_1.z.string().optional(),
    showWelcome: zod_1.z.boolean().optional(),
    showBeforeFirstMessage: zod_1.z.boolean().optional(),
    suggestedPrompts: zod_1.z.array(zod_1.z.string()).optional(),
    showBranding: zod_1.z.boolean().optional(),
    pulseAnimation: zod_1.z.boolean().optional(),
}).passthrough();
const behaviorSchema = zod_1.z.object({
    tone: zod_1.z.string().optional(),
    customPersona: zod_1.z.string().optional(),
    language: zod_1.z.string().optional(),
    multiLanguage: zod_1.z.boolean().optional(),
    aiModel: zod_1.z.string().optional(),
    temperature: zod_1.z.number().min(0).max(2).optional(),
    maxResponseTokens: zod_1.z.number().min(50).max(4000).optional(),
    systemPrompt: zod_1.z.string().optional(),
    contextMemory: zod_1.z.number().min(1).max(100).optional(),
    escalateOnKeywords: zod_1.z.array(zod_1.z.string()).optional(),
    escalateAfterMsgs: zod_1.z.number().min(0).max(50).optional(),
    escalateOnLowConfidence: zod_1.z.boolean().optional(),
    confidenceThreshold: zod_1.z.number().min(0).max(1).optional(),
    escalationMessage: zod_1.z.string().optional(),
    timezone: zod_1.z.string().optional(),
    schedule: zod_1.z.array(zod_1.z.object({
        day: zod_1.z.string(),
        start: zod_1.z.string(),
        end: zod_1.z.string(),
        enabled: zod_1.z.boolean(),
    })).optional(),
    outsideHoursMessage: zod_1.z.string().optional(),
    offlineMessage: zod_1.z.string().optional(),
    allowAIOutsideHours: zod_1.z.boolean().optional(),
    collectLeads: zod_1.z.boolean().optional(),
    leadTiming: zod_1.z.string().optional(),
    leadFields: zod_1.z.array(zod_1.z.object({
        key: zod_1.z.string(),
        label: zod_1.z.string(),
        type: zod_1.z.string(),
        required: zod_1.z.boolean(),
        options: zod_1.z.array(zod_1.z.string()).optional(),
    })).optional(),
    privacyNotice: zod_1.z.string().optional(),
}).passthrough();
const wsAccess = [auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, workspace_middleware_1.resolveWorkspace, workspace_middleware_1.checkWorkspaceAccess];
router.get("/", ...wsAccess, chatbot_controller_1.getChatbots);
router.post("/", ...wsAccess, (0, roleGuard_middleware_1.requireRole)("owner", "admin"), (0, validate_middleware_1.validate)(exports.createChatbotSchema), chatbot_controller_1.createChatbot);
router.get("/:id", ...wsAccess, chatbot_controller_1.getChatbot);
router.put("/:id", ...wsAccess, (0, roleGuard_middleware_1.requireRole)("owner", "admin"), (0, validate_middleware_1.validate)(exports.updateChatbotSchema), chatbot_controller_1.updateChatbot);
router.put("/:id/appearance", ...wsAccess, (0, roleGuard_middleware_1.requireRole)("owner", "admin"), (0, validate_middleware_1.validate)(appearanceSchema), chatbot_controller_1.updateAppearance);
router.put("/:id/behavior", ...wsAccess, (0, roleGuard_middleware_1.requireRole)("owner", "admin"), (0, validate_middleware_1.validate)(behaviorSchema), chatbot_controller_1.updateBehavior);
router.delete("/:id", ...wsAccess, (0, roleGuard_middleware_1.requireRole)("owner"), chatbot_controller_1.deleteChatbot);
router.post("/:id/regenerate-id", ...wsAccess, (0, roleGuard_middleware_1.requireRole)("owner", "admin"), chatbot_controller_1.regenerateId);
exports.default = router;
//# sourceMappingURL=chatbot.routes.js.map