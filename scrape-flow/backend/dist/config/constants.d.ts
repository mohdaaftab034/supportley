export declare const PLAN_LIMITS: {
    readonly starter: {
        readonly conversationsPerMonth: 500;
        readonly chatbots: 1;
        readonly teamMembers: 1;
        readonly storageGB: 0.5;
        readonly apiCallsPerMonth: 5000;
        readonly knowledgeSources: 5;
        readonly groqTrialTokens: 100000;
        readonly messagesPerDay: 50;
        readonly messagesPerMinute: 60;
        readonly maxTokensPerMessage: 300;
        readonly maxContextMemory: 4;
        readonly paidTokenBudget: 0;
    };
    readonly pro: {
        readonly conversationsPerMonth: 10000;
        readonly chatbots: 5;
        readonly teamMembers: 10;
        readonly storageGB: 2;
        readonly apiCallsPerMonth: 100000;
        readonly knowledgeSources: 100;
        readonly groqTrialTokens: 500000;
        readonly messagesPerDay: 2000;
        readonly messagesPerMinute: 150;
        readonly maxTokensPerMessage: 600;
        readonly maxContextMemory: 10;
        readonly paidTokenBudget: 300000;
    };
    readonly enterprise: {
        readonly conversationsPerMonth: number;
        readonly chatbots: number;
        readonly teamMembers: number;
        readonly storageGB: 50;
        readonly apiCallsPerMonth: number;
        readonly knowledgeSources: number;
        readonly groqTrialTokens: number;
        readonly messagesPerDay: number;
        readonly messagesPerMinute: 60;
        readonly maxTokensPerMessage: 1200;
        readonly maxContextMemory: 20;
        readonly paidTokenBudget: number;
    };
};
export declare const GROQ_MODELS: {
    readonly fast: "llama-3.1-8b-instant";
    readonly balanced: "llama-3.3-70b-versatile";
    readonly smart: "llama-3.1-70b-versatile";
    readonly groq: "llama-3.1-8b-instant";
};
export declare const DEFAULT_SYSTEM_PROMPT = "You are a helpful customer support assistant for {{company_name}}.\nBe concise, friendly, and professional.\nIf you cannot answer confidently from the provided knowledge, say so and offer to connect with a human agent.\n\nKnowledge Base Context:\n{{knowledge_context}}\n\nCurrent date: {{date}}";
export declare const RATE_LIMITS: {
    readonly widget: {
        readonly windowMs: 60000;
        readonly max: 30;
    };
    readonly widgetAI: {
        readonly windowMs: 60000;
        readonly max: 10;
    };
    readonly dashboard: {
        readonly windowMs: 60000;
        readonly max: 200;
    };
    readonly auth: {
        readonly windowMs: number;
        readonly max: 10;
    };
    readonly knowledgeSync: {
        readonly windowMs: number;
        readonly max: 10;
    };
};
export declare const TOKEN_EXPIRY: {
    readonly accessToken: "15m";
    readonly refreshToken: "7d";
    readonly emailVerify: number;
    readonly resetPassword: number;
};
export declare const BCRYPT_ROUNDS = 12;
//# sourceMappingURL=constants.d.ts.map