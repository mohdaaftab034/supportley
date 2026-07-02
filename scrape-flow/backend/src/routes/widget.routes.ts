import { Router } from "express";
import { z } from "zod";
import { getWidgetConfig, createWidgetSession, sendWidgetMessage, submitLead, submitCSAT } from "../controllers/widget.controller";
import { widgetLimiter, widgetAILimiter } from "../middleware/rateLimiter.middleware";
import { validateWidgetOrigin } from "../middleware/widgetAuth.middleware";
import { validate } from "../middleware/validate.middleware";

const router = Router();

export const widgetMessageSchema = z.object({
  message: z.string().min(1).max(5000).optional(),
  conversationId: z.string().optional(),
  sessionId: z.string().optional(),
  init: z.boolean().optional(),
  previewBehavior: z.any().optional(),
}).refine((data) => {
  if (!data.init && !data.message) return false;
  return true;
}, { message: "Message is required when init is not set" });

router.get("/widget/:chatbotId/config", widgetLimiter, validateWidgetOrigin, getWidgetConfig);
router.post("/widget/:chatbotId/session", widgetLimiter, validateWidgetOrigin, createWidgetSession);
router.post("/widget/:chatbotId/message", widgetLimiter, widgetAILimiter, validateWidgetOrigin, validate(widgetMessageSchema), sendWidgetMessage);
router.post("/widget/:chatbotId/lead", widgetLimiter, validateWidgetOrigin, submitLead);
router.post("/widget/:chatbotId/csat", widgetLimiter, validateWidgetOrigin, submitCSAT);

export default router;
