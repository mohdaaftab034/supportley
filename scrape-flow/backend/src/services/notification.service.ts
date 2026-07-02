import Notification from "../models/Notification";
import TeamMember from "../models/TeamMember";

interface SendNotificationOptions {
  userId: string;
  workspaceId: string;
  type: "escalation" | "assignment" | "mention" | "system" | "billing";
  title: string;
  message: string;
  data?: Record<string, any>;
}

export async function sendNotification(options: SendNotificationOptions): Promise<void> {
  await Notification.create({
    userId: options.userId,
    workspaceId: options.workspaceId,
    type: options.type,
    title: options.title,
    message: options.message,
    data: options.data,
  });
}

export async function notifyWorkspaceMembers(
  workspaceId: string,
  type: SendNotificationOptions["type"],
  title: string,
  message: string,
  data?: Record<string, any>,
  excludeUserId?: string
): Promise<void> {
  const members = await TeamMember.find({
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
    await Notification.insertMany(notifications);
  }
}
