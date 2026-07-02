export type AIProvider = "groq" | "deepseek" | "openrouter" | "openai" | "anthropic" | "google";
export type PlanTier = "free" | "pro" | "enterprise";

export interface AIModelConfig {
  id: string;
  name: string;
  provider: AIProvider;
  modelId: string;
  plan: PlanTier;
}

export const AI_MODELS: Record<string, AIModelConfig> = {
  groq: {
    id: "groq",
    name: "Groq",
    provider: "groq",
    modelId: "llama-3.1-8b-instant",
    plan: "free",
  },
  deepseek: {
    id: "deepseek",
    name: "DeepSeek",
    provider: "deepseek",
    modelId: "deepseek-chat",
    plan: "free",
  },
  openrouter: {
    id: "openrouter",
    name: "OpenRouter",
    provider: "openrouter",
    modelId: "meta-llama/llama-3.1-8b-instruct:free",
    plan: "free",
  },
  chatgpt: {
    id: "chatgpt",
    name: "ChatGPT",
    provider: "openai",
    modelId: "gpt-4o",
    plan: "pro",
  },
  claude: {
    id: "claude",
    name: "Claude",
    provider: "anthropic",
    modelId: "claude-3-5-sonnet-20241022",
    plan: "pro",
  },
  gemini: {
    id: "gemini",
    name: "Gemini",
    provider: "google",
    modelId: "gemini-1.5-pro",
    plan: "pro",
  },
};

export function getModelConfig(modelId: string): AIModelConfig | null {
  return AI_MODELS[modelId] || null;
}

export function isModelAllowedForPlan(modelId: string, plan: string): boolean {
  const config = getModelConfig(modelId);
  if (!config) return false;
  if (config.plan === "free") return true;
  if (config.plan === "pro") return plan === "pro" || plan === "enterprise";
  if (config.plan === "enterprise") return plan === "enterprise";
  return false;
}

export function getDefaultModelForPlan(plan: string): string {
  if (plan === "enterprise" || plan === "pro") return "chatgpt";
  return "groq";
}
