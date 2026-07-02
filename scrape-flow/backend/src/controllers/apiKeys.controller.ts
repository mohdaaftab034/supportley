import { Response, NextFunction } from "express";
import crypto from "crypto";
import ApiKey, { generateApiKey } from "../models/ApiKey";
import Webhook from "../models/Webhook";
import { sendSuccess, sendError } from "../utils/apiResponse";
import { AuthRequest } from "../types";

// ── API KEYS ──────────────────────────────────────────────────────

export async function getApiKeys(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;

    const keys = await ApiKey.find({ workspaceId, isActive: true })
      .select("-keyHash")
      .sort({ createdAt: -1 })
      .lean();

    sendSuccess(res, { keys });
  } catch (error) {
    next(error);
  }
}

export async function createApiKey(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;
    const userId = req.user?.userId;
    const { name, type = "test", permissions = ["read:conversations"] } = req.body;

    if (!name?.trim()) {
      sendError(res, "Key name required", 400);
      return;
    }

    const count = await ApiKey.countDocuments({ workspaceId, isActive: true });
    if (count >= 5) {
      sendError(res, "Max 5 API keys allowed. Revoke one first.", 403);
      return;
    }

    const { rawKey, hash, prefix } = generateApiKey(type);

    const apiKey = await ApiKey.create({
      workspaceId,
      createdBy: userId,
      name: name.trim(),
      type,
      keyHash: hash,
      keyPrefix: prefix,
      permissions,
    });

    sendSuccess(res, {
      _id: apiKey._id,
      name: apiKey.name,
      type: apiKey.type,
      rawKey,
      keyPrefix: apiKey.keyPrefix,
      permissions: apiKey.permissions,
      createdAt: apiKey.createdAt,
      message: "API key created. Copy it now — it will not be shown again.",
    });
  } catch (error) {
    next(error);
  }
}

export async function revokeApiKey(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;
    const { keyId } = req.params;

    const key = await ApiKey.findOneAndUpdate(
      { _id: keyId, workspaceId },
      { isActive: false },
      { new: true }
    );

    if (!key) {
      sendError(res, "Key not found", 404);
      return;
    }

    sendSuccess(res, { message: "API key revoked" });
  } catch (error) {
    next(error);
  }
}

// ── WEBHOOKS ──────────────────────────────────────────────────────

export async function getWebhooks(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;

    const webhooks = await Webhook.find({ workspaceId })
      .select("-secret")
      .sort({ createdAt: -1 })
      .lean();

    sendSuccess(res, { webhooks });
  } catch (error) {
    next(error);
  }
}

export async function createWebhook(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;
    const userId = req.user?.userId;
    const { url, events } = req.body;

    if (!url || !/^https:\/\/.+/.test(url)) {
      sendError(res, "Valid HTTPS URL required", 400);
      return;
    }

    if (!events || events.length === 0) {
      sendError(res, "Select at least one event", 400);
      return;
    }

    const count = await Webhook.countDocuments({ workspaceId });
    if (count >= 10) {
      sendError(res, "Max 10 webhooks allowed", 403);
      return;
    }

    const webhook = await Webhook.create({
      workspaceId,
      createdBy: userId,
      url,
      events,
    });

    sendSuccess(res, {
      _id: webhook._id,
      url: webhook.url,
      events: webhook.events,
      isActive: webhook.isActive,
      message: "Webhook created",
    });
  } catch (error) {
    next(error);
  }
}

export async function updateWebhook(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;
    const { id } = req.params;
    const { url, events, isActive } = req.body;

    const update: Record<string, any> = {};

    if (url !== undefined) {
      if (!/^https:\/\/.+/.test(url)) {
        sendError(res, "Valid HTTPS URL required", 400);
        return;
      }
      update.url = url;
    }

    if (events !== undefined) update.events = events;
    if (isActive !== undefined) update.isActive = isActive;

    const webhook = await Webhook.findOneAndUpdate(
      { _id: id, workspaceId },
      update,
      { new: true }
    ).select("-secret");

    if (!webhook) {
      sendError(res, "Webhook not found", 404);
      return;
    }

    sendSuccess(res, { ...webhook, message: "Webhook updated" });
  } catch (error) {
    next(error);
  }
}

export async function deleteWebhook(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;
    const { id } = req.params;

    const deleted = await Webhook.findOneAndDelete({ _id: id, workspaceId });
    if (!deleted) {
      sendError(res, "Webhook not found", 404);
      return;
    }

    sendSuccess(res, { message: "Webhook deleted" });
  } catch (error) {
    next(error);
  }
}

export async function testWebhook(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;
    const { id } = req.params;

    const webhook = await Webhook.findOne({ _id: id, workspaceId }).select("+secret");
    if (!webhook) {
      sendError(res, "Webhook not found", 404);
      return;
    }

    const payload = {
      event: "test.ping",
      timestamp: new Date().toISOString(),
      data: { message: "This is a test webhook from SupportLey" },
    };

    const signature = crypto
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

      sendSuccess(res, {
        status: response.status,
        ok: response.ok,
        message: response.ok ? "Test webhook sent successfully!" : `Webhook returned ${response.status}`,
      });
    } catch (err: any) {
      await webhook.updateOne({
        lastTriggeredAt: new Date(),
        lastStatus: "failed",
        $inc: { failureCount: 1 },
      });

      sendSuccess(res, { ok: false, message: `Failed to reach webhook URL: ${err.message}` });
    }
  } catch (error) {
    next(error);
  }
}
