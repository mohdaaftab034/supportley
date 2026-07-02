import { chatWithGroq, streamChatWithGroq } from "./groq.service";
import { chatWithOpenAI, streamChatWithOpenAI } from "./openai.service";
import { chatWithAnthropic, streamChatWithAnthropic } from "./anthropic.service";
import { chatWithDeepSeek, streamChatWithDeepSeek } from "./deepseek.service";
import { chatWithOpenRouter, streamChatWithOpenRouter } from "./openrouter.service";
import { chatWithGemini, streamChatWithGemini } from "./gemini.service";
import { getModelConfig, isModelAllowedForPlan } from "../../config/aiModels";
import Workspace from "../../models/Workspace";

export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface AIOptions {
  messages: AIMessage[];
  modelId: string;
  workspaceId: string;
  temperature?: number;
  maxTokens?: number;
}

interface AIResponse {
  content: string;
  tokensUsed: number;
  model: string;
  finishReason?: string;
}

export async function chatWithAI(options: AIOptions): Promise<AIResponse> {
  const { messages, modelId, workspaceId, temperature, maxTokens } = options;

  const modelConfig = getModelConfig(modelId);
  if (!modelConfig) {
    throw new Error(`AI model "${modelId}" is not recognized.`);
  }

  const workspace = await Workspace.findById(workspaceId).select("plan").lean();
  if (!workspace) {
    throw new Error("Workspace not found");
  }

  if (!isModelAllowedForPlan(modelId, workspace.plan || "starter")) {
    throw new Error(`PAYMENT_REQUIRED: "${modelConfig.name}" requires a ${modelConfig.plan} plan.`);
  }

  switch (modelConfig.provider) {
    case "groq":
      return chatWithGroq({
        messages: messages as any,
        model: modelId,
        temperature,
        maxTokens,
        workspaceId,
      });

    case "deepseek":
      return chatWithDeepSeek({
        messages: messages as any,
        model: modelConfig.modelId,
        temperature,
        maxTokens,
      });

    case "openrouter":
      return chatWithOpenRouter({
        messages: messages as any,
        model: modelConfig.modelId,
        temperature,
        maxTokens,
      });

    case "openai":
      return chatWithOpenAI({
        messages: messages as any,
        model: modelConfig.modelId,
        temperature,
        maxTokens,
      });

    case "anthropic": {
      const systemMsg = messages.find((m) => m.role === "system");
      const chatMessages = messages.filter((m) => m.role !== "system");
      return chatWithAnthropic({
        system: systemMsg?.content,
        messages: chatMessages as { role: "user" | "assistant"; content: string }[],
        model: modelConfig.modelId,
        temperature,
        maxTokens,
      });
    }

    case "google":
      return chatWithGemini({
        messages: messages as any,
        model: modelConfig.modelId,
        temperature,
        maxTokens,
      });

    default:
      throw new Error(`Unsupported AI provider: ${modelConfig.provider}`);
  }
}

export async function streamChatWithAI(
  options: AIOptions,
  onChunk: (chunk: string) => void,
  onDone: (tokensUsed: number) => void
): Promise<string> {
  const { messages, modelId, workspaceId, temperature, maxTokens } = options;

  const modelConfig = getModelConfig(modelId);
  if (!modelConfig) {
    throw new Error(`AI model "${modelId}" is not recognized.`);
  }

  const workspace = await Workspace.findById(workspaceId).select("plan").lean();
  if (!workspace) {
    throw new Error("Workspace not found");
  }

  if (!isModelAllowedForPlan(modelId, workspace.plan || "starter")) {
    throw new Error(`PAYMENT_REQUIRED: "${modelConfig.name}" requires a ${modelConfig.plan} plan.`);
  }

  switch (modelConfig.provider) {
    case "groq":
      return streamChatWithGroq(
        {
          messages: messages as any,
          model: modelId,
          temperature,
          maxTokens,
          workspaceId,
        },
        onChunk,
        onDone
      );

    case "deepseek":
      return streamChatWithDeepSeek(
        {
          messages: messages as any,
          model: modelConfig.modelId,
          temperature,
          maxTokens,
        },
        onChunk,
        onDone
      );

    case "openrouter":
      return streamChatWithOpenRouter(
        {
          messages: messages as any,
          model: modelConfig.modelId,
          temperature,
          maxTokens,
        },
        onChunk,
        onDone
      );

    case "openai":
      return streamChatWithOpenAI(
        {
          messages: messages as any,
          model: modelConfig.modelId,
          temperature,
          maxTokens,
        },
        onChunk,
        onDone
      );

    case "anthropic": {
      const systemMsg = messages.find((m) => m.role === "system");
      const chatMessages = messages.filter((m) => m.role !== "system");
      return streamChatWithAnthropic(
        {
          system: systemMsg?.content,
          messages: chatMessages as { role: "user" | "assistant"; content: string }[],
          model: modelConfig.modelId,
          temperature,
          maxTokens,
        },
        onChunk,
        onDone
      );
    }

    case "google":
      return streamChatWithGemini(
        {
          messages: messages as any,
          model: modelConfig.modelId,
          temperature,
          maxTokens,
        },
        onChunk,
        onDone
      );

    default:
      throw new Error(`Unsupported AI provider: ${modelConfig.provider}`);
  }
}
