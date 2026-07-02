import { Router } from "express";
import { z } from "zod";
import { getConversations, getConversation, updateStatus, assignConversation, addTags, removeTag, getMessages, sendMessage, snoozeConversation, exportTranscript, sendCsat, deleteConversation, aiSuggest, toggleAutoReply } from "../controllers/conversation.controller";
import { authenticate } from "../middleware/auth.middleware";
import { dashboardLimiter } from "../middleware/rateLimiter.middleware";
import { validate } from "../middleware/validate.middleware";

const router = Router({ mergeParams: true });

export const sendMessageSchema = z.object({
  content: z.string().min(1).max(10000),
  type: z.enum(["text", "image", "file"]).optional(),
});

router.get("/", authenticate, dashboardLimiter, getConversations);
router.get("/:id", authenticate, dashboardLimiter, getConversation);
router.put("/:id/status", authenticate, dashboardLimiter, updateStatus);
router.put("/:id/assign", authenticate, dashboardLimiter, assignConversation);
router.put("/:id/auto-reply", authenticate, dashboardLimiter, toggleAutoReply);
router.post("/:id/tags", authenticate, dashboardLimiter, addTags);
router.delete("/:id/tags/:tag", authenticate, dashboardLimiter, removeTag);
router.get("/:id/messages", authenticate, dashboardLimiter, getMessages);
router.post("/:id/messages", authenticate, dashboardLimiter, validate(sendMessageSchema), sendMessage);
router.put("/:id/snooze", authenticate, dashboardLimiter, snoozeConversation);
router.get("/:id/export", authenticate, dashboardLimiter, exportTranscript);
router.post("/:id/send-csat", authenticate, dashboardLimiter, sendCsat);
router.delete("/:id", authenticate, dashboardLimiter, deleteConversation);
router.post("/:id/ai-suggest", authenticate, dashboardLimiter, aiSuggest);

export default router;
