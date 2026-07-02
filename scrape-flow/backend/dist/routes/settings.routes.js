"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.workspaceSettingsRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../middleware/auth.middleware");
const workspace_middleware_1 = require("../middleware/workspace.middleware");
const roleGuard_middleware_1 = require("../middleware/roleGuard.middleware");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const cloudinary_1 = require("../config/cloudinary");
const profile = __importStar(require("../controllers/profile.controller"));
const workspace = __importStar(require("../controllers/workspaceSettings.controller"));
const notif = __importStar(require("../controllers/notifications.controller"));
const apiKeys = __importStar(require("../controllers/apiKeys.controller"));
const danger = __importStar(require("../controllers/dangerZone.controller"));
const router = (0, express_1.Router)();
const avatarUpload = (0, cloudinary_1.createUploader)("avatars");
const logoUpload = (0, cloudinary_1.createUploader)("logos");
router.use(auth_middleware_1.authenticate);
// ══════════════════════════════════════════════════════════════
// PROFILE — /api/settings/profile
// ══════════════════════════════════════════════════════════════
router.get("/profile", rateLimiter_middleware_1.dashboardLimiter, profile.getProfile);
router.put("/profile", rateLimiter_middleware_1.dashboardLimiter, profile.updateProfile);
router.post("/profile/avatar", rateLimiter_middleware_1.dashboardLimiter, avatarUpload.single("avatar"), profile.uploadAvatar);
router.delete("/profile/avatar", rateLimiter_middleware_1.dashboardLimiter, profile.removeAvatar);
router.post("/profile/resend-verification", rateLimiter_middleware_1.authLimiter, profile.resendVerification);
router.put("/profile/password", rateLimiter_middleware_1.authLimiter, profile.changePassword);
// ══════════════════════════════════════════════════════════════
// NOTIFICATIONS — /api/settings/notifications
// ══════════════════════════════════════════════════════════════
router.get("/notifications", rateLimiter_middleware_1.dashboardLimiter, notif.getPreferences);
router.put("/notifications", rateLimiter_middleware_1.dashboardLimiter, notif.updatePreferences);
router.post("/notifications/test-push", rateLimiter_middleware_1.dashboardLimiter, notif.sendTestPush);
// ══════════════════════════════════════════════════════════════
// WORKSPACE SETTINGS — /api/workspaces/:wId/settings
// ══════════════════════════════════════════════════════════════
// Create a sub-router for workspace-scoped settings
exports.workspaceSettingsRouter = (0, express_1.Router)({ mergeParams: true });
exports.workspaceSettingsRouter.use(workspace_middleware_1.workspaceGuard);
// Identity
exports.workspaceSettingsRouter.get("/identity", rateLimiter_middleware_1.dashboardLimiter, workspace.getIdentity);
exports.workspaceSettingsRouter.put("/identity", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, workspace.updateIdentity);
exports.workspaceSettingsRouter.post("/identity/logo", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, logoUpload.single("logo"), workspace.uploadLogo);
exports.workspaceSettingsRouter.delete("/identity/logo", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, workspace.removeLogo);
exports.workspaceSettingsRouter.put("/identity/domain", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, workspace.updateCustomDomain);
exports.workspaceSettingsRouter.post("/identity/domain/verify", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, workspace.verifyCustomDomain);
// API Keys
exports.workspaceSettingsRouter.get("/keys", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, apiKeys.getApiKeys);
exports.workspaceSettingsRouter.post("/keys", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.authLimiter, apiKeys.createApiKey);
exports.workspaceSettingsRouter.delete("/keys/:keyId", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, apiKeys.revokeApiKey);
// Webhooks
exports.workspaceSettingsRouter.get("/webhooks", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, apiKeys.getWebhooks);
exports.workspaceSettingsRouter.post("/webhooks", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.authLimiter, apiKeys.createWebhook);
exports.workspaceSettingsRouter.put("/webhooks/:id", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, apiKeys.updateWebhook);
exports.workspaceSettingsRouter.delete("/webhooks/:id", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, apiKeys.deleteWebhook);
exports.workspaceSettingsRouter.post("/webhooks/:id/test", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.dashboardLimiter, apiKeys.testWebhook);
// Danger Zone
exports.workspaceSettingsRouter.delete("/danger/conversations", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.authLimiter, danger.deleteAllConversations);
exports.workspaceSettingsRouter.post("/danger/reset-chatbot/:chatbotId", (0, roleGuard_middleware_1.requireRole)("owner", "admin"), rateLimiter_middleware_1.authLimiter, danger.resetChatbot);
exports.workspaceSettingsRouter.post("/danger/transfer-ownership", (0, roleGuard_middleware_1.requireRole)("owner"), rateLimiter_middleware_1.authLimiter, danger.transferOwnership);
exports.workspaceSettingsRouter.delete("/danger/workspace", (0, roleGuard_middleware_1.requireRole)("owner"), rateLimiter_middleware_1.authLimiter, danger.deleteWorkspace);
exports.default = router;
//# sourceMappingURL=settings.routes.js.map