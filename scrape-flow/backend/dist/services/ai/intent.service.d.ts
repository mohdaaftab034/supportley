interface IntentResult {
    isEscalation: boolean;
    confidence: number;
    detectedKeywords: string[];
}
export declare function detectIntent(message: string, escalationKeywords: string[]): IntentResult;
export {};
//# sourceMappingURL=intent.service.d.ts.map