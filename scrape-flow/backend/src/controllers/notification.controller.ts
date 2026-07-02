import { Response, NextFunction } from "express";
import Notification from "../models/Notification";
import { sendSuccess, sendPaginated } from "../utils/apiResponse";
import { parsePagination } from "../utils/pagination";
import { AuthRequest } from "../types";

export async function getNotifications(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = { userId: req.user?.userId };

    const [notifications, total] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(filter),
    ]);

    sendPaginated(res, notifications, total, page, limit);
  } catch (error) {
    next(error);
  }
}

export async function markAllRead(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await Notification.updateMany(
      { userId: req.user?.userId, isRead: false },
      { isRead: true }
    );
    sendSuccess(res, { message: "All notifications marked as read" });
  } catch (error) {
    next(error);
  }
}

export async function markRead(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user?.userId },
      { isRead: true }
    );
    sendSuccess(res, { message: "Notification marked as read" });
  } catch (error) {
    next(error);
  }
}
