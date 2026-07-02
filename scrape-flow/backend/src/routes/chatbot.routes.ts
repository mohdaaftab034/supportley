import { Router } from "express";
import { z } from "zod";
import { getChatbots, createChatbot, getChatbot, updateChatbot, updateAppearance, updateBehavior, deleteChatbot, regenerateId } from "../controllers/chatbot.controller";
import { authenticate } from "../middleware/auth.middleware";
import { resolveWorkspace, checkWorkspaceAccess } from "../middleware/workspace.middleware";
import { dashboardLimiter } from "../middleware/rateLimiter.middleware";
import { requireRole } from "../middleware/roleGuard.middleware";
import { validate } from "../middleware/validate.middleware";

const router = Router({ mergeParams: true });

export const createChatbotSchema = z.object({
  name: z.string().min(1).max(100),
});

export const updateChatbotSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
  allowedDomains: z.array(z.string()).optional(),
});

const appearanceSchema = z.object({
  primaryColor: z.string().optional(),
  accentColor: z.string().optional(),
  bgColor: z.string().optional(),
  textColor: z.string().optional(),
  userBubbleColor: z.string().optional(),
  userBubbleTextColor: z.string().optional(),
  botBubbleColor: z.string().optional(),
  headerBgColor: z.string().optional(),
  headerTextColor: z.string().optional(),
  launcherIconColor: z.string().optional(),
  messagesBgColor: z.string().optional(),
  inputBgColor: z.string().optional(),
  inputBorderColor: z.string().optional(),
  inputPlaceholderColor: z.string().optional(),
  sendBtnIconColor: z.string().optional(),
  footerBorderColor: z.string().optional(),
  poweredByTextColor: z.string().optional(),
  typingIndicatorColor: z.string().optional(),
  scrollbarColor: z.string().optional(),
  shape: z.enum(["square", "rounded", "pill"]).optional(),
  launcherSize: z.number().optional(),
  windowWidth: z.number().optional(),
  windowHeight: z.number().optional(),
  messageRadius: z.number().optional(),
  fontFamily: z.string().optional(),
  fontSize: z.number().optional(),
  position: z.enum(["bottom-right", "bottom-left"]).optional(),
  offsetX: z.number().optional(),
  offsetY: z.number().optional(),
  zIndex: z.number().optional(),
  botName: z.string().optional(),
  botAvatar: z.string().optional(),
  onlineStatus: z.string().optional(),
  theme: z.string().optional(),
  welcomeMessage: z.string().optional(),
  showWelcome: z.boolean().optional(),
  showBeforeFirstMessage: z.boolean().optional(),
  suggestedPrompts: z.array(z.string()).optional(),
  showBranding: z.boolean().optional(),
  pulseAnimation: z.boolean().optional(),
}).passthrough();

const behaviorSchema = z.object({
  tone: z.string().optional(),
  customPersona: z.string().optional(),
  language: z.string().optional(),
  multiLanguage: z.boolean().optional(),
  aiModel: z.string().optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxResponseTokens: z.number().min(50).max(4000).optional(),
  systemPrompt: z.string().optional(),
  contextMemory: z.number().min(1).max(100).optional(),
  escalateOnKeywords: z.array(z.string()).optional(),
  escalateAfterMsgs: z.number().min(0).max(50).optional(),
  escalateOnLowConfidence: z.boolean().optional(),
  confidenceThreshold: z.number().min(0).max(1).optional(),
  escalationMessage: z.string().optional(),
  timezone: z.string().optional(),
  schedule: z.array(z.object({
    day: z.string(),
    start: z.string(),
    end: z.string(),
    enabled: z.boolean(),
  })).optional(),
  outsideHoursMessage: z.string().optional(),
  offlineMessage: z.string().optional(),
  allowAIOutsideHours: z.boolean().optional(),
  collectLeads: z.boolean().optional(),
  leadTiming: z.string().optional(),
  leadFields: z.array(z.object({
    key: z.string(),
    label: z.string(),
    type: z.string(),
    required: z.boolean(),
    options: z.array(z.string()).optional(),
  })).optional(),
  privacyNotice: z.string().optional(),
}).passthrough();

const wsAccess = [authenticate, dashboardLimiter, resolveWorkspace, checkWorkspaceAccess];

router.get("/", ...wsAccess, getChatbots);
router.post("/", ...wsAccess, requireRole("owner", "admin"), validate(createChatbotSchema), createChatbot);
router.get("/:id", ...wsAccess, getChatbot);
router.put("/:id", ...wsAccess, requireRole("owner", "admin"), validate(updateChatbotSchema), updateChatbot);
router.put("/:id/appearance", ...wsAccess, requireRole("owner", "admin"), validate(appearanceSchema), updateAppearance);
router.put("/:id/behavior", ...wsAccess, requireRole("owner", "admin"), validate(behaviorSchema), updateBehavior);
router.delete("/:id", ...wsAccess, requireRole("owner"), deleteChatbot);
router.post("/:id/regenerate-id", ...wsAccess, requireRole("owner", "admin"), regenerateId);

export default router;
