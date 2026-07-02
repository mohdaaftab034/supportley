interface SendNotificationOptions {
    userId: string;
    workspaceId: string;
    type: "escalation" | "assignment" | "mention" | "system" | "billing";
    title: string;
    message: string;
    data?: Record<string, any>;
}
export declare function sendNotification(options: SendNotificationOptions): Promise<void>;
export declare function notifyWorkspaceMembers(workspaceId: string, type: SendNotificationOptions["type"], title: string, message: string, data?: Record<string, any>, excludeUserId?: string): Promise<void>;
export {};
//# sourceMappingURL=notification.service.d.ts.map