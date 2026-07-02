import { AnalyticsEventType } from "../types";
export declare function trackEvent(workspaceId: string, chatbotId: string, eventType: AnalyticsEventType, value?: number, metadata?: Record<string, any>): Promise<void>;
export declare function getAnalytics(workspaceId: string, startDate: Date, endDate: Date, chatbotId?: string): Promise<{
    dailyVolume: any[];
    csat: {
        average: any;
        count: any;
    };
    resolutionRate: string;
    avgResponseTimeMs: any;
    totalConversations: number;
    totalResolved: number;
}>;
//# sourceMappingURL=analytics.service.d.ts.map