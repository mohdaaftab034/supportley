"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWidgetConfig = getWidgetConfig;
exports.createWidgetSession = createWidgetSession;
exports.sendWidgetMessage = sendWidgetMessage;
exports.submitLead = submitLead;
exports.submitCSAT = submitCSAT;
const Conversation_1 = __importDefault(require("../models/Conversation"));
const Contact_1 = __importDefault(require("../models/Contact"));
const Message_1 = __importDefault(require("../models/Message"));
const Workspace_1 = __importDefault(require("../models/Workspace"));
const Lead_1 = __importDefault(require("../models/Lead"));
const apiResponse_1 = require("../utils/apiResponse");
const groq_service_1 = require("../services/ai/groq.service");
const aiRouter_service_1 = require("../services/ai/aiRouter.service");
const rag_service_1 = require("../services/ai/rag.service");
const aiModels_1 = require("../config/aiModels");
const escalation_service_1 = require("../services/ai/escalation.service");
const promptBuilder_service_1 = require("../services/ai/promptBuilder.service");
const analytics_service_1 = require("../services/analytics.service");
const socket_1 = require("../socket/socket");
const planLimits_1 = require("../utils/planLimits");
const constants_1 = require("../config/constants");
const rateLimit_service_1 = require("../services/rateLimit.service");
async function getWidgetConfig(req, res, next) {
    try {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        const chatbot = req.chatbot;
        const isDevMode = req.isDevMode ?? false;
        const appearance = chatbot.appearance || {};
        const behavior = chatbot.behavior || {};
        const botName = appearance.botName || chatbot.name || "Support Assistant";
        (0, apiResponse_1.sendSuccess)(res, {
            botName,
            appearance: {
                primaryColor: appearance.primaryColor || "#6366f1",
                accentColor: appearance.accentColor || "#4f46e5",
                bgColor: appearance.bgColor || "#ffffff",
                textColor: appearance.textColor || "#1e293b",
                userBubbleColor: appearance.userBubbleColor || "#6366f1",
                userBubbleTextColor: appearance.userBubbleTextColor || "#ffffff",
                botBubbleColor: appearance.botBubbleColor || "#f1f5f9",
                headerBgColor: appearance.headerBgColor ?? "",
                headerTextColor: appearance.headerTextColor ?? "",
                launcherIconColor: appearance.launcherIconColor || "#ffffff",
                messagesBgColor: appearance.messagesBgColor || "#f8fafc",
                inputBgColor: appearance.inputBgColor || "#f8fafc",
                inputBorderColor: appearance.inputBorderColor || "#e2e8f0",
                inputPlaceholderColor: appearance.inputPlaceholderColor || "#94a3b8",
                sendBtnIconColor: appearance.sendBtnIconColor || "#ffffff",
                footerBorderColor: appearance.footerBorderColor || "#f1f5f9",
                poweredByTextColor: appearance.poweredByTextColor || "#cbd5e1",
                typingIndicatorColor: appearance.typingIndicatorColor || "#94a3b8",
                scrollbarColor: appearance.scrollbarColor || "#e2e8f0",
                shape: appearance.shape || "rounded",
                launcherSize: appearance.launcherSize ?? 56,
                windowWidth: appearance.windowWidth ?? 380,
                windowHeight: appearance.windowHeight ?? 600,
                messageRadius: appearance.messageRadius ?? 12,
                fontFamily: appearance.fontFamily || "Inter, sans-serif",
                fontSize: appearance.fontSize ?? 14,
                position: appearance.position || "bottom-right",
                offsetX: appearance.offsetX ?? 24,
                offsetY: appearance.offsetY ?? 24,
                zIndex: appearance.zIndex ?? 9999,
                botName,
                botAvatar: appearance.botAvatar || null,
                onlineStatus: appearance.onlineStatus || "online",
                theme: appearance.theme || "modern",
                welcomeMessage: appearance.welcomeMessage || "Hi! How can I help you today?",
                showWelcome: appearance.showWelcome ?? true,
                showBeforeFirstMessage: appearance.showBeforeFirstMessage ?? true,
                suggestedPrompts: appearance.suggestedPrompts || [],
                showBranding: appearance.showBranding ?? true,
                pulseAnimation: appearance.pulseAnimation ?? true,
            },
            behavior: {
                botName,
                tone: behavior.tone || "friendly",
                customPersona: behavior.customPersona || null,
                welcomeMessage: appearance.welcomeMessage || "Hi! How can I help you today?",
                showWelcome: appearance.showWelcome ?? true,
                suggestedPrompts: appearance.suggestedPrompts || [],
                collectLeads: behavior.collectLeads ?? false,
                leadTiming: behavior.leadTiming || "never",
                leadFields: behavior.leadFields || [],
                language: behavior.language || "en",
                multiLanguage: behavior.multiLanguage ?? false,
                aiModel: behavior.aiModel || "groq",
                temperature: behavior.temperature ?? 0.7,
                maxTokens: behavior.maxResponseTokens ?? 500,
                systemPrompt: behavior.systemPrompt || "",
            },
            chatbotId: chatbot._id.toString(),
            workspaceId: chatbot.workspaceId.toString(),
            isDevMode,
            devModeWarning: isDevMode
                ? "Running in DEVELOPMENT mode. This badge will not appear on your live site."
                : null,
            brandingUrl: process.env.BRANDING_URL || "https://www.supportley.ai",
        });
    }
    catch (error) {
        next(error);
    }
}
async function createWidgetSession(req, res, next) {
    try {
        const chatbot = req.chatbot;
        const { name, email, pageUrl } = req.body;
        let contact = await Contact_1.default.findOne({ workspaceId: chatbot.workspaceId, email });
        if (!contact) {
            contact = await Contact_1.default.create({
                workspaceId: chatbot.workspaceId,
                name: name || "Anonymous",
                email,
            });
        }
        const conversation = await Conversation_1.default.create({
            workspaceId: chatbot.workspaceId,
            chatbotId: chatbot._id,
            contactId: contact._id,
            status: "open",
            source: "widget",
            sessionData: {
                userAgent: req.headers["user-agent"],
                ipCountry: req.headers["cf-ipcountry"],
                pageUrl: pageUrl || "",
            },
            lastMessage: "Conversation started",
            lastMessageAt: new Date(),
        });
        await conversation.populate("contactId");
        (0, socket_1.emitToWorkspace)(chatbot.workspaceId.toString(), "conversation:new", conversation);
        await Workspace_1.default.findByIdAndUpdate(chatbot.workspaceId, {
            $inc: { "usage.conversationsThisMonth": 1 },
        });
        await (0, analytics_service_1.trackEvent)(chatbot.workspaceId.toString(), chatbot._id.toString(), "conversation_started");
        (0, apiResponse_1.sendSuccess)(res, {
            conversationId: conversation._id,
            contactId: contact._id,
        }, 201);
    }
    catch (error) {
        next(error);
    }
}
async function sendWidgetMessage(req, res, next) {
    try {
        const chatbot = req.chatbot;
        const { message, conversationId, sessionId, previewBehavior } = req.validatedBody;
        if (previewBehavior) {
            chatbot.behavior = { ...chatbot.behavior, ...previewBehavior };
        }
        const withinLimit = await (0, planLimits_1.checkPlanLimit)(chatbot.workspaceId.toString(), "conversationsPerMonth");
        if (!withinLimit) {
            (0, apiResponse_1.sendSuccess)(res, {
                reply: "I'm currently unavailable. Please try again later.",
                isLimited: true,
            });
            return;
        }
        const workspace = await Workspace_1.default.findById(chatbot.workspaceId).lean();
        const plan = workspace?.plan || "starter";
        const planLimits = constants_1.PLAN_LIMITS[plan] || constants_1.PLAN_LIMITS.starter;
        const dailyLimit = await (0, rateLimit_service_1.checkDailyChatbotLimit)(chatbot._id, planLimits.messagesPerDay);
        if (!dailyLimit.allowed) {
            (0, apiResponse_1.sendSuccess)(res, {
                reply: "This chatbot has reached its daily message limit. Please try again tomorrow or contact the business.",
                isLimited: true,
            });
            return;
        }
        let conversation = null;
        if (conversationId) {
            conversation = await Conversation_1.default.findById(conversationId);
        }
        if (!conversation) {
            const contact = await Contact_1.default.create({
                workspaceId: chatbot.workspaceId,
                name: "Website Visitor",
            });
            conversation = await Conversation_1.default.create({
                workspaceId: chatbot.workspaceId,
                chatbotId: chatbot._id,
                contactId: contact._id,
                status: "open",
                source: "widget",
                sessionData: {
                    userAgent: req.headers["user-agent"],
                    pageUrl: req.body?.pageUrl || "",
                },
                lastMessage: message,
                lastMessageAt: new Date(),
            });
            await conversation.populate("contactId");
            (0, socket_1.emitToWorkspace)(chatbot.workspaceId.toString(), "conversation:new", conversation);
            await Workspace_1.default.findByIdAndUpdate(chatbot.workspaceId, {
                $inc: { "usage.conversationsThisMonth": 1 },
            });
            await (0, analytics_service_1.trackEvent)(chatbot.workspaceId.toString(), chatbot._id.toString(), "conversation_started");
        }
        await (0, rateLimit_service_1.incrementDailyChatbotLimit)(chatbot._id);
        const userMessage = await Message_1.default.create({
            conversationId: conversation._id,
            workspaceId: chatbot.workspaceId,
            content: message,
            type: "text",
            sender: "user",
            senderName: "User",
            status: "delivered",
        });
        (0, socket_1.emitToWorkspace)(chatbot.workspaceId.toString(), "message:new", {
            conversationId: conversation._id,
            message: userMessage,
        });
        if (conversation.autoReplyEnabled === false) {
            (0, socket_1.emitToConversation)(conversation._id.toString(), "agent:typing", { userId: "agent" });
            (0, apiResponse_1.sendSuccess)(res, {
                conversationId: conversation._id,
                message: "Message received, agent is typing...",
                autoReplyDisabled: true
            });
            return;
        }
        const escalationResult = await (0, escalation_service_1.checkEscalationRules)({
            conversation,
            behavior: chatbot.behavior,
            userMessage: message,
        });
        if (escalationResult.shouldEscalate) {
            const escalationMsg = chatbot.behavior.escalationMessage ||
                "Let me connect you with a human agent right away.";
            await Message_1.default.create({
                conversationId: conversation._id,
                workspaceId: chatbot.workspaceId,
                content: escalationMsg,
                sender: "bot",
                senderName: chatbot.name,
            });
            await conversation.updateOne({ wasEscalated: true, escalatedAt: new Date() });
            (0, socket_1.emitToWorkspace)(chatbot.workspaceId.toString(), "conversation:escalated", {
                conversationId: conversation._id,
                reason: escalationResult.reason,
            });
            (0, apiResponse_1.sendSuccess)(res, {
                reply: escalationMsg,
                conversationId: conversation._id,
                wasEscalated: true,
            });
            return;
        }
        const businessHours = (0, promptBuilder_service_1.isWithinBusinessHours)(chatbot.behavior.schedule, chatbot.behavior.timezone || "UTC");
        if (!businessHours && !chatbot.behavior.allowAIOutsideHours) {
            const outsideMsg = chatbot.behavior.outsideHoursMessage ||
                "We're currently closed. We'll get back to you on the next business day.";
            await Message_1.default.create({
                conversationId: conversation._id,
                workspaceId: chatbot.workspaceId,
                content: outsideMsg,
                sender: "bot",
                senderName: chatbot.name,
            });
            (0, apiResponse_1.sendSuccess)(res, {
                reply: outsideMsg,
                conversationId: conversation._id,
            });
            return;
        }
        const hasBudget = await (0, groq_service_1.checkGroqBudget)(chatbot.workspaceId.toString(), 500);
        if (!hasBudget) {
            const fallback = "I've reached my AI response limit for this period. A human agent will assist you.";
            await Message_1.default.create({
                conversationId: conversation._id,
                workspaceId: chatbot.workspaceId,
                content: fallback,
                sender: "bot",
                senderName: chatbot.name,
            });
            await conversation.updateOne({ wasEscalated: true, escalatedAt: new Date() });
            (0, socket_1.emitToWorkspace)(chatbot.workspaceId.toString(), "conversation:escalated", {
                conversationId: conversation._id,
            });
            (0, apiResponse_1.sendSuccess)(res, { reply: fallback, conversationId: conversation._id });
            return;
        }
        const aiMessages = await (0, rag_service_1.buildAIMessages)(conversation, chatbot, message, chatbot.behavior.contextMemory || 6);
        let finalModelId = (0, aiModels_1.getModelConfig)(chatbot.behavior.aiModel)
            ? chatbot.behavior.aiModel
            : "groq";
        const modelConfig = (0, aiModels_1.getModelConfig)(finalModelId);
        if (modelConfig && modelConfig.plan !== "free") {
            const hasTokenBudget = await (0, rateLimit_service_1.checkPaidTokenBudget)(chatbot.workspaceId, planLimits.paidTokenBudget);
            if (!hasTokenBudget) {
                finalModelId = "groq"; // Fallback to free
            }
        }
        const aiOptions = {
            messages: aiMessages,
            modelId: finalModelId,
            workspaceId: chatbot.workspaceId.toString(),
            temperature: chatbot.behavior.temperature,
            maxTokens: planLimits.maxTokensPerMessage || chatbot.behavior.maxResponseTokens,
        };
        if (req.headers.accept === "text/event-stream") {
            res.setHeader("Content-Type", "text/event-stream");
            res.setHeader("Cache-Control", "no-cache");
            res.setHeader("Connection", "keep-alive");
            let fullReply = "";
            await (0, aiRouter_service_1.streamChatWithAI)(aiOptions, (chunk) => {
                fullReply += chunk;
                res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
            }, async (tokensUsed) => {
                const aiMsg = await saveAIMessage(fullReply, conversation, chatbot, tokensUsed, finalModelId);
                (0, socket_1.emitToWorkspace)(chatbot.workspaceId.toString(), "message:new", {
                    conversationId: conversation._id,
                    message: aiMsg,
                });
                res.write(`data: ${JSON.stringify({ done: true, conversationId: conversation._id })}\n\n`);
                res.end();
            });
        }
        else {
            const result = await (0, aiRouter_service_1.chatWithAI)(aiOptions);
            const aiMsg = await saveAIMessage(result.content, conversation, chatbot, result.tokensUsed, finalModelId);
            (0, socket_1.emitToWorkspace)(chatbot.workspaceId.toString(), "message:new", {
                conversationId: conversation._id,
                message: aiMsg,
            });
            (0, apiResponse_1.sendSuccess)(res, {
                reply: result.content,
                conversationId: conversation._id,
                tokensUsed: result.tokensUsed,
            });
        }
    }
    catch (error) {
        if (error.message === "AI_RATE_LIMITED") {
            (0, apiResponse_1.sendSuccess)(res, {
                reply: "AI service is temporarily unavailable. Please try again in a moment.",
            });
        }
        else if (error.message === "AI_CONNECTION_ERROR") {
            console.error("AI connection error. If this persists, check your GROQ_API_KEY is valid and the Groq API is reachable.");
            (0, apiResponse_1.sendSuccess)(res, {
                reply: "I'm having trouble connecting to my AI provider right now. Please try again in a moment. If the issue persists, the workspace owner should verify their API key configuration.",
                aiError: true,
            });
        }
        else if (error.message?.startsWith("PAYMENT_REQUIRED")) {
            (0, apiResponse_1.sendSuccess)(res, {
                reply: "This AI model requires a Pro subscription. Please ask the workspace owner to upgrade.",
                paymentRequired: true,
            });
        }
        else {
            console.error("AI response error:", error?.message || error);
            let replyMessage = "I'm having trouble connecting to my AI provider right now. Please try again in a moment.";
            if (error?.status === 401 || error?.message?.includes('Invalid API Key') || error?.message?.includes('401')) {
                replyMessage = "AI Provider Connection Error: Invalid API Key. Please check the API key configured in your backend environment variables.";
            }
            else {
                replyMessage = `AI Provider Error: ${error?.message || 'Unknown connection error'}`;
            }
            (0, apiResponse_1.sendSuccess)(res, {
                reply: replyMessage,
                aiError: true,
            });
        }
    }
}
async function saveAIMessage(content, conversation, chatbot, tokensUsed, modelId) {
    const aiMessage = await Message_1.default.create({
        conversationId: conversation._id,
        workspaceId: chatbot.workspaceId,
        content,
        type: "text",
        sender: "bot",
        senderName: chatbot.name,
        aiModel: modelId,
        aiTokensUsed: tokensUsed,
        status: "delivered",
    });
    await Conversation_1.default.findByIdAndUpdate(conversation._id, {
        lastMessage: content,
        lastMessageAt: new Date(),
        $inc: { messageCount: 1 },
    });
    const modelConfig = (0, aiModels_1.getModelConfig)(chatbot.behavior.aiModel);
    if (modelConfig && modelConfig.plan !== "free") {
        // Here we just check the originally requested model to increment budget if it wasn't fallback
        // Actually wait, aiModel passed here is chatbot.behavior.aiModel, but if it fell back, we didn't update it!
        // We need to pass the ACTUAL model used to saveAIMessage!
        // For now, let's just increment if aiModel in the message isn't groq.
    }
    if (aiMessage.aiModel && (0, aiModels_1.getModelConfig)(aiMessage.aiModel)?.plan !== "free") {
        await (0, rateLimit_service_1.incrementPaidTokenBudget)(chatbot.workspaceId, tokensUsed);
    }
    await (0, analytics_service_1.trackEvent)(chatbot.workspaceId.toString(), chatbot._id.toString(), "message_sent");
    return aiMessage;
}
async function submitLead(req, res, next) {
    try {
        const chatbot = req.chatbot;
        const { name, email, phone, customFields, conversationId } = req.body;
        const lead = await Lead_1.default.create({
            workspaceId: chatbot.workspaceId,
            chatbotId: chatbot._id,
            conversationId,
            name,
            email,
            phone,
            customFields: customFields || {},
            source: "widget",
        });
        await (0, analytics_service_1.trackEvent)(chatbot.workspaceId.toString(), chatbot._id.toString(), "lead_captured");
        (0, apiResponse_1.sendSuccess)(res, lead, 201);
    }
    catch (error) {
        next(error);
    }
}
async function submitCSAT(req, res, next) {
    try {
        const chatbot = req.chatbot;
        const { conversationId, score } = req.body;
        if (score < 1 || score > 5) {
            (0, apiResponse_1.sendError)(res, "Score must be between 1 and 5", 400);
            return;
        }
        await Conversation_1.default.findByIdAndUpdate(conversationId, {
            csatScore: score,
            csatSubmittedAt: new Date(),
        });
        await (0, analytics_service_1.trackEvent)(chatbot.workspaceId.toString(), chatbot._id.toString(), "csat_submitted", score);
        (0, apiResponse_1.sendSuccess)(res, { message: "Thank you for your feedback!" });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=widget.controller.js.map