import path from "path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler } from "./middleware/errorHandler.middleware";
import authRoutes from "./routes/auth.routes";
import workspaceRoutes from "./routes/workspace.routes";
import chatbotRoutes from "./routes/chatbot.routes";
import conversationRoutes from "./routes/conversation.routes";
import knowledgeRoutes from "./routes/knowledge.routes";
import analyticsRoutes from "./routes/analytics.routes";
import teamRoutes from "./routes/team.routes";
import billingRoutes from "./routes/billing.routes";
import notificationRoutes from "./routes/notification.routes";
import widgetRoutes from "./routes/widget.routes";
import webhookRoutes from "./routes/webhook.routes";
import settingsRoutes, {
  workspaceSettingsRouter,
} from "./routes/settings.routes";
import installationRoutes from "./routes/installation.routes";
import { authenticate } from "./middleware/auth.middleware";
import { dashboardLimiter } from "./middleware/rateLimiter.middleware";
import { initializeCronJobs } from "./jobs/cron.service";

// Initialize scheduled background jobs
initializeCronJobs();

const app = express();

// Security
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);

      const allowedOrigins = [
        process.env.FRONTEND_URL || "http://localhost:3000",
        ...(process.env.EXTRA_ORIGINS ? process.env.EXTRA_ORIGINS.split(",") : []),
      ];

      if (
        allowedOrigins.includes(origin) ||
        /^http:\/\/localhost:\d+$/.test(origin) ||
        /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)
      ) {
        return callback(null, true);
      }

      callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "X-Widget-Version",
      "x-workspace-id",
      "Origin",
      "Accept",
    ],
  }),
);

// Static files (widget.js, etc.)
app.use(express.static(path.join(__dirname, "../public")));

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Logging
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("short"));
}

// Sanitize req.body to prevent MongoDB operator injection (Express 5 compat)
app.use((req, _res, next) => {
  if (req.body && typeof req.body === "object" && !Array.isArray(req.body)) {
    const sanitize = (obj: any): any => {
      if (typeof obj !== "object" || obj === null) return obj;
      if (Array.isArray(obj)) return obj.map(sanitize);
      const cleaned: any = {};
      for (const [key, value] of Object.entries(obj)) {
        if (key.startsWith("$")) continue;
        cleaned[key.replace(/\./g, "_")] = sanitize(value);
      }
      return cleaned;
    };
    req.body = sanitize(req.body);
  }
  next();
});

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Auth routes (no workspace prefix)
app.use("/api/auth", authRoutes);

// Notification routes (user-level, not workspace)
app.use(
  "/api/notifications",
  authenticate,
  dashboardLimiter,
  notificationRoutes,
);

// Widget routes (public, no auth)
app.use("/api", widgetRoutes);

// Webhook routes
app.use("/api", webhookRoutes);

// Settings routes (profile, notifications — user-level)
app.use("/api/settings", settingsRoutes);

// Workspace-scoped routes (settings, team, etc.)
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/workspaces/:wId/settings", workspaceSettingsRouter);
app.use("/api/workspaces/:wId/chatbots", chatbotRoutes);
app.use("/api/workspaces/:wId/conversations", conversationRoutes);
app.use("/api/workspaces/:wId/chatbots/:cId/knowledge", knowledgeRoutes);
app.use("/api/workspaces/:wId/analytics", analyticsRoutes);
app.use("/api/workspaces/:wId/team", teamRoutes);
app.use("/api/workspaces/:wId/billing", billingRoutes);
app.use("/api/workspaces/:wId", installationRoutes);

// Error handler (must be last)
app.use(errorHandler);

export default app;
