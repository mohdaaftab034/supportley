"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getNotifications = getNotifications;
exports.markAllRead = markAllRead;
exports.markRead = markRead;
const Notification_1 = __importDefault(require("../models/Notification"));
const apiResponse_1 = require("../utils/apiResponse");
const pagination_1 = require("../utils/pagination");
async function getNotifications(req, res, next) {
    try {
        const { page, limit, skip } = (0, pagination_1.parsePagination)(req.query);
        const filter = { userId: req.user?.userId };
        const [notifications, total] = await Promise.all([
            Notification_1.default.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
            Notification_1.default.countDocuments(filter),
        ]);
        (0, apiResponse_1.sendPaginated)(res, notifications, total, page, limit);
    }
    catch (error) {
        next(error);
    }
}
async function markAllRead(req, res, next) {
    try {
        await Notification_1.default.updateMany({ userId: req.user?.userId, isRead: false }, { isRead: true });
        (0, apiResponse_1.sendSuccess)(res, { message: "All notifications marked as read" });
    }
    catch (error) {
        next(error);
    }
}
async function markRead(req, res, next) {
    try {
        await Notification_1.default.findOneAndUpdate({ _id: req.params.id, userId: req.user?.userId }, { isRead: true });
        (0, apiResponse_1.sendSuccess)(res, { message: "Notification marked as read" });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=notification.controller.js.map