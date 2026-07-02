import { Response, NextFunction } from "express";
import User from "../models/User";
import { sendSuccess, sendError } from "../utils/apiResponse";
import { AuthRequest } from "../types";

const PREF_FIELDS = [
  "emailNewConversation", "emailConversationReply", "emailLowCSAT",
  "emailAllConversations", "emailWeeklyReport", "emailBillingAlerts",
  "emailTeamUpdates", "browserPushEnabled", "digestFrequency",
];

function getDefaultPrefs() {
  return {
    emailNewConversation: true,
    emailConversationReply: true,
    emailLowCSAT: true,
    emailAllConversations: false,
    emailWeeklyReport: true,
    emailBillingAlerts: true,
    emailTeamUpdates: true,
    browserPushEnabled: false,
    digestFrequency: "realtime",
  };
}

export async function getPreferences(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user?.userId).select("notificationPrefs").lean();

    sendSuccess(res, user?.notificationPrefs ?? getDefaultPrefs());
  } catch (error) {
    next(error);
  }
}

export async function updatePreferences(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const updates: Record<string, any> = {};

    for (const field of PREF_FIELDS) {
      if (req.body[field] !== undefined) {
        updates[`notificationPrefs.${field}`] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      sendError(res, "No valid fields provided", 400);
      return;
    }

    if (req.body.digestFrequency &&
        !["realtime", "15min", "hourly", "daily"].includes(req.body.digestFrequency)) {
      sendError(res, "Invalid digest frequency", 400);
      return;
    }

    const user = await User.findByIdAndUpdate(
      req.user?.userId,
      { $set: updates },
      { new: true }
    ).select("notificationPrefs");

    sendSuccess(res, { ...user!.notificationPrefs, message: "Notification preferences saved" });
  } catch (error) {
    next(error);
  }
}

export async function sendTestPush(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { emitToUser } = await import("../socket/socket");
    emitToUser(req.user?.userId!, "notification:test", {
      title: "Test Notification",
      body: "Your browser notifications are working correctly!",
      icon: "/logo.png",
    });

    sendSuccess(res, { message: "Test notification sent" });
  } catch (error) {
    next(error);
  }
}
