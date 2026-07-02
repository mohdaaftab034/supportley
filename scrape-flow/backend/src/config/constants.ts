export const PLAN_LIMITS = {
  starter: {
    conversationsPerMonth: 500,
    chatbots: 1,
    teamMembers: 1,
    storageGB: 0.5,
    apiCallsPerMonth: 5000,
    knowledgeSources: 5,
    groqTrialTokens: 100_000,
    messagesPerDay: 50,
    messagesPerMinute: 60,
    maxTokensPerMessage: 300,
    maxContextMemory: 4,
    paidTokenBudget: 0,
  },
  pro: {
    conversationsPerMonth: 10_000,
    chatbots: 5,
    teamMembers: 10,
    storageGB: 2,
    apiCallsPerMonth: 100_000,
    knowledgeSources: 100,
    groqTrialTokens: 500_000,
    messagesPerDay: 2000,
    messagesPerMinute: 150,
    maxTokensPerMessage: 600,
    maxContextMemory: 10,
    paidTokenBudget: 300_000,
  },
  enterprise: {
    conversationsPerMonth: Infinity,
    chatbots: Infinity,
    teamMembers: Infinity,
    storageGB: 50,
    apiCallsPerMonth: Infinity,
    knowledgeSources: Infinity,
    groqTrialTokens: Infinity,
    messagesPerDay: Infinity,
    messagesPerMinute: 60,
    maxTokensPerMessage: 1200,
    maxContextMemory: 20,
    paidTokenBudget: Infinity,
  },
} as const;

export const GROQ_MODELS = {
  fast: "llama-3.1-8b-instant",
  balanced: "llama-3.3-70b-versatile",
  smart: "llama-3.1-70b-versatile",
  groq: "llama-3.1-8b-instant",
} as const;

export const DEFAULT_SYSTEM_PROMPT = `You are a helpful customer support assistant for {{company_name}}.
Be concise, friendly, and professional.
If you cannot answer confidently from the provided knowledge, say so and offer to connect with a human agent.

Knowledge Base Context:
{{knowledge_context}}

Current date: {{date}}`;

export const RATE_LIMITS = {
  widget: { windowMs: 60_000, max: 30 },
  widgetAI: { windowMs: 60_000, max: 10 },
  dashboard: { windowMs: 60_000, max: 200 },
  auth: { windowMs: 15 * 60_000, max: 10 },
  knowledgeSync: { windowMs: 60 * 60_000, max: 10 },
} as const;

export const TOKEN_EXPIRY = {
  accessToken: "15m",
  refreshToken: "7d",
  emailVerify: 24 * 60 * 60 * 1000,
  resetPassword: 60 * 60 * 1000,
} as const;

export const BCRYPT_ROUNDS = 12;
