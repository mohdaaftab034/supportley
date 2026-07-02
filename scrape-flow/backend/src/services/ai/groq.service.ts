import { getGroqClient } from "../../config/groq";
import { GROQ_MODELS } from "../../config/constants";
import { getModelConfig } from "../../config/aiModels";
import Workspace from "../../models/Workspace";
import User from "../../models/User";
import Groq from "groq-sdk";

interface ChatOptions {
  messages: Groq.Chat.ChatCompletionMessageParam[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
  workspaceId: string;
}

function resolveGroqModel(modelId?: string): string {
  if (!modelId) return GROQ_MODELS.fast;

  const modelConfig = getModelConfig(modelId);
  if (modelConfig?.provider === "groq" && modelConfig.modelId) {
    return modelConfig.modelId;
  }

  if (modelId in GROQ_MODELS) {
    return GROQ_MODELS[modelId as keyof typeof GROQ_MODELS];
  }

  return modelId;
}

export async function chatWithGroq(options: ChatOptions) {
  const {
    messages,
    model,
    temperature = 0.7,
    maxTokens = 500,
    workspaceId,
  } = options;

  try {
    const groqModel = resolveGroqModel(model);
    const groq = getGroqClient();
    const response = await groq.chat.completions.create({
      model: groqModel,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: false,
    });

    const tokensUsed = response.usage?.total_tokens ?? 0;
    await trackGroqUsage(workspaceId, tokensUsed);

    return {
      content: response.choices[0].message.content ?? "",
      tokensUsed,
      model: groqModel,
      finishReason: response.choices[0].finish_reason,
    };
  } catch (error: any) {
    if (error.status === 429) {
      throw new Error("AI_RATE_LIMITED");
    }
    if (!error.status || error.message?.toLowerCase().includes("connection") || error.code === "ECONNRESET" || error.code === "ECONNREFUSED" || error.code === "EAI_AGAIN") {
      throw new Error("AI_CONNECTION_ERROR");
    }
    throw error;
  }
}

export async function streamChatWithGroq(
  options: ChatOptions,
  onChunk: (chunk: string) => void,
  onDone: (tokensUsed: number) => void
): Promise<string> {
  try {
    const {
      messages,
      model,
      temperature = 0.7,
      maxTokens = 500,
      workspaceId,
    } = options;

    const groqModel = resolveGroqModel(model);
    const groq = getGroqClient();
    const stream = await groq.chat.completions.create({
      model: groqModel,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: true,
    });

    let fullContent = "";
    let tokensUsed = 0;

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? "";
      fullContent += delta;
      if (delta) onChunk(delta);
      const chunkUsage = (chunk as any).usage;
      if (chunkUsage) tokensUsed = chunkUsage.total_tokens;
    }

    await trackGroqUsage(workspaceId, tokensUsed);
    onDone(tokensUsed);
    return fullContent;
  } catch (error: any) {
    if (error.status === 429) {
      throw new Error("AI_RATE_LIMITED");
    }
    if (!error.status || error.message?.toLowerCase().includes("connection") || error.code === "ECONNRESET" || error.code === "ECONNREFUSED" || error.code === "EAI_AGAIN") {
      throw new Error("AI_CONNECTION_ERROR");
    }
    throw error;
  }
}

export async function checkGroqBudget(
  workspaceId: string,
  estimatedTokens: number
): Promise<boolean> {
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) return false;

  const limit = workspace.plan === "enterprise"
    ? Infinity
    : workspace.plan === "pro"
      ? 500_000
      : 100_000;

  if (limit === Infinity) return true;

  const owner = await User.findById(workspace.owner);
  if (!owner) return false;

  return (owner.groqTrialUsed + estimatedTokens) < limit;
}

async function trackGroqUsage(workspaceId: string, tokens: number): Promise<void> {
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) return;

  await User.findByIdAndUpdate(workspace.owner, {
    $inc: { groqTrialUsed: tokens },
  });
}
