"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendNotification = sendNotification;
exports.notifyWorkspaceMembers = notifyWorkspaceMembers;
const Notification_1 = __importDefault(require("../models/Notification"));
const TeamMember_1 = __importDefault(require("../models/TeamMember"));
async function sendNotification(options) {
    await Notification_1.default.create({
        userId: options.userId,
        workspaceId: options.workspaceId,
        type: options.type,
        title: options.title,
        message: options.message,
        data: options.data,
    });
}
async function notifyWorkspaceMembers(workspaceId, type, title, message, data, excludeUserId) {
    const members = await TeamMember_1.default.find({
        workspaceId,
        status: "active",
        ...(excludeUserId ? { userId: { $ne: excludeUserId } } : {}),
    });
    const notifications = members.map((member) => ({
        userId: member.userId,
        workspaceId,
        type,
        title,
        message,
        data,
    }));
    if (notifications.length > 0) {
        await Notification_1.default.insertMany(notifications);
    }
}
//# sourceMappingURL=notification.service.js.map