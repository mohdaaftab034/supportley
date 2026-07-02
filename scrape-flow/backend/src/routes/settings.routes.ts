import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { workspaceGuard } from "../middleware/workspace.middleware";
import { requireRole } from "../middleware/roleGuard.middleware";
import { dashboardLimiter, authLimiter } from "../middleware/rateLimiter.middleware";
import { createUploader } from "../config/cloudinary";
import * as profile from "../controllers/profile.controller";
import * as workspace from "../controllers/workspaceSettings.controller";
import * as notif from "../controllers/notifications.controller";
import * as apiKeys from "../controllers/apiKeys.controller";
import * as danger from "../controllers/dangerZone.controller";

const router = Router();
const avatarUpload = createUploader("avatars");
const logoUpload = createUploader("logos");

router.use(authenticate);

// ══════════════════════════════════════════════════════════════
// PROFILE — /api/settings/profile
// ══════════════════════════════════════════════════════════════
router.get("/profile", dashboardLimiter, profile.getProfile);
router.put("/profile", dashboardLimiter, profile.updateProfile);
router.post("/profile/avatar", dashboardLimiter, avatarUpload.single("avatar"), profile.uploadAvatar);
router.delete("/profile/avatar", dashboardLimiter, profile.removeAvatar);
router.post("/profile/resend-verification", authLimiter, profile.resendVerification);
router.put("/profile/password", authLimiter, profile.changePassword);

// ══════════════════════════════════════════════════════════════
// NOTIFICATIONS — /api/settings/notifications
// ══════════════════════════════════════════════════════════════
router.get("/notifications", dashboardLimiter, notif.getPreferences);
router.put("/notifications", dashboardLimiter, notif.updatePreferences);
router.post("/notifications/test-push", dashboardLimiter, notif.sendTestPush);

// ══════════════════════════════════════════════════════════════
// WORKSPACE SETTINGS — /api/workspaces/:wId/settings
// ══════════════════════════════════════════════════════════════

// Create a sub-router for workspace-scoped settings
export const workspaceSettingsRouter = Router({ mergeParams: true });

workspaceSettingsRouter.use(workspaceGuard);

// Identity
workspaceSettingsRouter.get("/identity", dashboardLimiter, workspace.getIdentity);
workspaceSettingsRouter.put("/identity", requireRole("owner", "admin"), dashboardLimiter, workspace.updateIdentity);
workspaceSettingsRouter.post("/identity/logo", requireRole("owner", "admin"), dashboardLimiter, logoUpload.single("logo"), workspace.uploadLogo);
workspaceSettingsRouter.delete("/identity/logo", requireRole("owner", "admin"), dashboardLimiter, workspace.removeLogo);
workspaceSettingsRouter.put("/identity/domain", requireRole("owner", "admin"), dashboardLimiter, workspace.updateCustomDomain);
workspaceSettingsRouter.post("/identity/domain/verify", requireRole("owner", "admin"), dashboardLimiter, workspace.verifyCustomDomain);

// API Keys
workspaceSettingsRouter.get("/keys", requireRole("owner", "admin"), dashboardLimiter, apiKeys.getApiKeys);
workspaceSettingsRouter.post("/keys", requireRole("owner", "admin"), authLimiter, apiKeys.createApiKey);
workspaceSettingsRouter.delete("/keys/:keyId", requireRole("owner", "admin"), dashboardLimiter, apiKeys.revokeApiKey);

// Webhooks
workspaceSettingsRouter.get("/webhooks", requireRole("owner", "admin"), dashboardLimiter, apiKeys.getWebhooks);
workspaceSettingsRouter.post("/webhooks", requireRole("owner", "admin"), authLimiter, apiKeys.createWebhook);
workspaceSettingsRouter.put("/webhooks/:id", requireRole("owner", "admin"), dashboardLimiter, apiKeys.updateWebhook);
workspaceSettingsRouter.delete("/webhooks/:id", requireRole("owner", "admin"), dashboardLimiter, apiKeys.deleteWebhook);
workspaceSettingsRouter.post("/webhooks/:id/test", requireRole("owner", "admin"), dashboardLimiter, apiKeys.testWebhook);

// Danger Zone
workspaceSettingsRouter.delete("/danger/conversations", requireRole("owner", "admin"), authLimiter, danger.deleteAllConversations);
workspaceSettingsRouter.post("/danger/reset-chatbot/:chatbotId", requireRole("owner", "admin"), authLimiter, danger.resetChatbot);
workspaceSettingsRouter.post("/danger/transfer-ownership", requireRole("owner"), authLimiter, danger.transferOwnership);
workspaceSettingsRouter.delete("/danger/workspace", requireRole("owner"), authLimiter, danger.deleteWorkspace);

export default router;
