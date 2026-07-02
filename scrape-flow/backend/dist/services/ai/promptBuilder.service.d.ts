interface WeeklyScheduleItem {
    day: string;
    start: string;
    end: string;
    enabled: boolean;
}
export declare function isWithinBusinessHours(schedule: WeeklyScheduleItem[] | undefined, timezone?: string): boolean;
export declare function buildSystemPrompt(behavior: any, knowledgeContext: string, currentTime: string, isBusinessHours: boolean): string;
export {};
//# sourceMappingURL=promptBuilder.service.d.ts.map