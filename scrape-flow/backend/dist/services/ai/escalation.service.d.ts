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
export declare function checkEscalationRules(input: EscalationInput): Promise<EscalationResult>;
export {};
//# sourceMappingURL=escalation.service.d.ts.map