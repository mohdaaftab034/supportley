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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const errorHandler_middleware_1 = require("./middleware/errorHandler.middleware");
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const workspace_routes_1 = __importDefault(require("./routes/workspace.routes"));
const chatbot_routes_1 = __importDefault(require("./routes/chatbot.routes"));
const conversation_routes_1 = __importDefault(require("./routes/conversation.routes"));
const knowledge_routes_1 = __importDefault(require("./routes/knowledge.routes"));
const analytics_routes_1 = __importDefault(require("./routes/analytics.routes"));
const team_routes_1 = __importDefault(require("./routes/team.routes"));
const billing_routes_1 = __importDefault(require("./routes/billing.routes"));
const notification_routes_1 = __importDefault(require("./routes/notification.routes"));
const widget_routes_1 = __importDefault(require("./routes/widget.routes"));
const webhook_routes_1 = __importDefault(require("./routes/webhook.routes"));
const settings_routes_1 = __importStar(require("./routes/settings.routes"));
const installation_routes_1 = __importDefault(require("./routes/installation.routes"));
const auth_middleware_1 = require("./middleware/auth.middleware");
const rateLimiter_middleware_1 = require("./middleware/rateLimiter.middleware");
const cron_service_1 = require("./jobs/cron.service");
// Initialize scheduled background jobs
(0, cron_service_1.initializeCronJobs)();
const app = (0, express_1.default)();
// Security
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: "cross-origin" },
}));
app.use((0, cors_1.default)({
    origin: function (origin, callback) {
        if (!origin)
            return callback(null, true);
        const allowedOrigins = [
            process.env.FRONTEND_URL || "http://localhost:3000",
            ...(process.env.EXTRA_ORIGINS ? process.env.EXTRA_ORIGINS.split(",") : []),
        ];
        if (allowedOrigins.includes(origin) ||
            /^http:\/\/localhost:\d+$/.test(origin) ||
            /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) {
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
}));
// Static files (widget.js, etc.)
app.use(express_1.default.static(path_1.default.join(__dirname, "../public")));
// Body parsing
app.use(express_1.default.json({ limit: "10mb" }));
app.use(express_1.default.urlencoded({ extended: true }));
// Logging
if (process.env.NODE_ENV !== "test") {
    app.use((0, morgan_1.default)("short"));
}
// Sanitize req.body to prevent MongoDB operator injection (Express 5 compat)
app.use((req, _res, next) => {
    if (req.body && typeof req.body === "object" && !Array.isArray(req.body)) {
        const sanitize = (obj) => {
            if (typeof obj !== "object" || obj === null)
                return obj;
            if (Array.isArray(obj))
                return obj.map(sanitize);
            const cleaned = {};
            for (const [key, value] of Object.entries(obj)) {
                if (key.startsWith("$"))
                    continue;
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
app.use("/api/auth", auth_routes_1.default);
// Notification routes (user-level, not workspace)
app.use("/api/notifications", auth_middleware_1.authenticate, rateLimiter_middleware_1.dashboardLimiter, notification_routes_1.default);
// Widget routes (public, no auth)
app.use("/api", widget_routes_1.default);
// Webhook routes
app.use("/api", webhook_routes_1.default);
// Settings routes (profile, notifications — user-level)
app.use("/api/settings", settings_routes_1.default);
// Workspace-scoped routes (settings, team, etc.)
app.use("/api/workspaces", workspace_routes_1.default);
app.use("/api/workspaces/:wId/settings", settings_routes_1.workspaceSettingsRouter);
app.use("/api/workspaces/:wId/chatbots", chatbot_routes_1.default);
app.use("/api/workspaces/:wId/conversations", conversation_routes_1.default);
app.use("/api/workspaces/:wId/chatbots/:cId/knowledge", knowledge_routes_1.default);
app.use("/api/workspaces/:wId/analytics", analytics_routes_1.default);
app.use("/api/workspaces/:wId/team", team_routes_1.default);
app.use("/api/workspaces/:wId/billing", billing_routes_1.default);
app.use("/api/workspaces/:wId", installation_routes_1.default);
// Error handler (must be last)
app.use(errorHandler_middleware_1.errorHandler);
exports.default = app;
//# sourceMappingURL=app.js.map