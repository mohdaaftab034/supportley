"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkEscalationRules = checkEscalationRules;
async function checkEscalationRules(input) {
    const { conversation, behavior, userMessage } = input;
    const lowerMsg = userMessage.toLowerCase();
    // Rule 1: Keyword escalation
    if (behavior.escalateOnKeywords?.length > 0) {
        const matched = behavior.escalateOnKeywords.filter((kw) => lowerMsg.includes(kw.toLowerCase()));
        if (matched.length > 0) {
            if (behavior.escalateOnLowConfidence) {
                const confidence = matched.length > 2 ? 0.9 : 0.7;
                if (confidence >= (behavior.confidenceThreshold ?? 0.6)) {
                    return {
                        shouldEscalate: true,
                        reason: `Escalation keywords detected: ${matched.join(", ")}`,
                    };
                }
            }
        }
    }
    // Rule 2: Message count escalation (max messages before forcing human)
    if (behavior.escalateAfterMsgs && conversation.messageCount >= behavior.escalateAfterMsgs) {
        return {
            shouldEscalate: true,
            reason: `Message count (${conversation.messageCount}) exceeded escalation threshold (${behavior.escalateAfterMsgs})`,
        };
    }
    return { shouldEscalate: false };
}
//# sourceMappingURL=escalation.service.js.map