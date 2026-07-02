import { IConversation } from "../../models/Conversation";

interface EscalationInput {
  conversation: IConversation;
  behavior: any;
  userMessage: string;
}

interface EscalationResult {
  shouldEscalate: boolean;
  reason?: string;
}

export async function checkEscalationRules(input: EscalationInput): Promise<EscalationResult> {
  const { conversation, behavior, userMessage } = input;
  const lowerMsg = userMessage.toLowerCase();

  // Rule 1: Keyword escalation
  if (behavior.escalateOnKeywords?.length > 0) {
    const matched = behavior.escalateOnKeywords.filter((kw: string) =>
      lowerMsg.includes(kw.toLowerCase())
    );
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
