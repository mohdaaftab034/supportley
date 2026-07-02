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
exports.getApiKeys = getApiKeys;
exports.createApiKey = createApiKey;
exports.revokeApiKey = revokeApiKey;
exports.getWebhooks = getWebhooks;
exports.createWebhook = createWebhook;
exports.updateWebhook = updateWebhook;
exports.deleteWebhook = deleteWebhook;
exports.testWebhook = testWebhook;
const crypto_1 = __importDefault(require("crypto"));
const ApiKey_1 = __importStar(require("../models/ApiKey"));
const Webhook_1 = __importDefault(require("../models/Webhook"));
const apiResponse_1 = require("../utils/apiResponse");
// ── API KEYS ──────────────────────────────────────────────────────
async function getApiKeys(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const keys = await ApiKey_1.default.find({ workspaceId, isActive: true })
            .select("-keyHash")
            .sort({ createdAt: -1 })
            .lean();
        (0, apiResponse_1.sendSuccess)(res, { keys });
    }
    catch (error) {
        next(error);
    }
}
async function createApiKey(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const userId = req.user?.userId;
        const { name, type = "test", permissions = ["read:conversations"] } = req.body;
        if (!name?.trim()) {
            (0, apiResponse_1.sendError)(res, "Key name required", 400);
            return;
        }
        const count = await ApiKey_1.default.countDocuments({ workspaceId, isActive: true });
        if (count >= 5) {
            (0, apiResponse_1.sendError)(res, "Max 5 API keys allowed. Revoke one first.", 403);
            return;
        }
        const { rawKey, hash, prefix } = (0, ApiKey_1.generateApiKey)(type);
        const apiKey = await ApiKey_1.default.create({
            workspaceId,
            createdBy: userId,
            name: name.trim(),
            type,
            keyHash: hash,
            keyPrefix: prefix,
            permissions,
        });
        (0, apiResponse_1.sendSuccess)(res, {
            _id: apiKey._id,
            name: apiKey.name,
            type: apiKey.type,
            rawKey,
            keyPrefix: apiKey.keyPrefix,
            permissions: apiKey.permissions,
            createdAt: apiKey.createdAt,
            message: "API key created. Copy it now — it will not be shown again.",
        });
    }
    catch (error) {
        next(error);
    }
}
async function revokeApiKey(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const { keyId } = req.params;
        const key = await ApiKey_1.default.findOneAndUpdate({ _id: keyId, workspaceId }, { isActive: false }, { new: true });
        if (!key) {
            (0, apiResponse_1.sendError)(res, "Key not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, { message: "API key revoked" });
    }
    catch (error) {
        next(error);
    }
}
// ── WEBHOOKS ──────────────────────────────────────────────────────
async function getWebhooks(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const webhooks = await Webhook_1.default.find({ workspaceId })
            .select("-secret")
            .sort({ createdAt: -1 })
            .lean();
        (0, apiResponse_1.sendSuccess)(res, { webhooks });
    }
    catch (error) {
        next(error);
    }
}
async function createWebhook(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const userId = req.user?.userId;
        const { url, events } = req.body;
        if (!url || !/^https:\/\/.+/.test(url)) {
            (0, apiResponse_1.sendError)(res, "Valid HTTPS URL required", 400);
            return;
        }
        if (!events || events.length === 0) {
            (0, apiResponse_1.sendError)(res, "Select at least one event", 400);
            return;
        }
        const count = await Webhook_1.default.countDocuments({ workspaceId });
        if (count >= 10) {
            (0, apiResponse_1.sendError)(res, "Max 10 webhooks allowed", 403);
            return;
        }
        const webhook = await Webhook_1.default.create({
            workspaceId,
            createdBy: userId,
            url,
            events,
        });
        (0, apiResponse_1.sendSuccess)(res, {
            _id: webhook._id,
            url: webhook.url,
            events: webhook.events,
            isActive: webhook.isActive,
            message: "Webhook created",
        });
    }
    catch (error) {
        next(error);
    }
}
async function updateWebhook(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const { id } = req.params;
        const { url, events, isActive } = req.body;
        const update = {};
        if (url !== undefined) {
            if (!/^https:\/\/.+/.test(url)) {
                (0, apiResponse_1.sendError)(res, "Valid HTTPS URL required", 400);
                return;
            }
            update.url = url;
        }
        if (events !== undefined)
            update.events = events;
        if (isActive !== undefined)
            update.isActive = isActive;
        const webhook = await Webhook_1.default.findOneAndUpdate({ _id: id, workspaceId }, update, { new: true }).select("-secret");
        if (!webhook) {
            (0, apiResponse_1.sendError)(res, "Webhook not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, { ...webhook, message: "Webhook updated" });
    }
    catch (error) {
        next(error);
    }
}
async function deleteWebhook(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const { id } = req.params;
        const deleted = await Webhook_1.default.findOneAndDelete({ _id: id, workspaceId });
        if (!deleted) {
            (0, apiResponse_1.sendError)(res, "Webhook not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, { message: "Webhook deleted" });
    }
    catch (error) {
        next(error);
    }
}
async function testWebhook(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const { id } = req.params;
        const webhook = await Webhook_1.default.findOne({ _id: id, workspaceId }).select("+secret");
        if (!webhook) {
            (0, apiResponse_1.sendError)(res, "Webhook not found", 404);
            return;
        }
        const payload = {
            event: "test.ping",
            timestamp: new Date().toISOString(),
            data: { message: "This is a test webhook from SupportLey" },
        };
        const signature = crypto_1.default
            .createHmac("sha256", webhook.secret)
            .update(JSON.stringify(payload))
            .digest("hex");
        try {
            const response = await fetch(webhook.url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-SupportLey-Signature": signature,
                    "X-SupportLey-Event": "test.ping",
                },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(5000),
            });
            await webhook.updateOne({
                lastTriggeredAt: new Date(),
                lastStatus: response.ok ? "success" : "failed",
            });
            (0, apiResponse_1.sendSuccess)(res, {
                status: response.status,
                ok: response.ok,
                message: response.ok ? "Test webhook sent successfully!" : `Webhook returned ${response.status}`,
            });
        }
        catch (err) {
            await webhook.updateOne({
                lastTriggeredAt: new Date(),
                lastStatus: "failed",
                $inc: { failureCount: 1 },
            });
            (0, apiResponse_1.sendSuccess)(res, { ok: false, message: `Failed to reach webhook URL: ${err.message}` });
        }
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=apiKeys.controller.js.map