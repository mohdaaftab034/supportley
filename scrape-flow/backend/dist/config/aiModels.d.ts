export type AIProvider = "groq" | "deepseek" | "openrouter" | "openai" | "anthropic" | "google";
export type PlanTier = "free" | "pro" | "enterprise";
export interface AIModelConfig {
    id: string;
    name: string;
    provider: AIProvider;
    modelId: string;
    plan: PlanTier;
}
export declare const AI_MODELS: Record<string, AIModelConfig>;
export declare function getModelConfig(modelId: string): AIModelConfig | null;
export declare function isModelAllowedForPlan(modelId: string, plan: string): boolean;
export declare function getDefaultModelForPlan(plan: string): string;
//# sourceMappingURL=aiModels.d.ts.map