"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectIntent = detectIntent;
function detectIntent(message, escalationKeywords) {
    const lower = message.toLowerCase();
    const detectedKeywords = escalationKeywords.filter((kw) => lower.includes(kw.toLowerCase()));
    if (detectedKeywords.length === 0) {
        return { isEscalation: false, confidence: 0, detectedKeywords: [] };
    }
    return {
        isEscalation: true,
        confidence: detectedKeywords.length > 2 ? 0.9 : 0.7,
        detectedKeywords,
    };
}
//# sourceMappingURL=intent.service.js.map