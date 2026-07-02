import { GoogleGenerativeAI } from "@google/generative-ai";

interface ChatOptions {
  messages: { role: "system" | "user" | "assistant"; content: string }[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export async function chatWithGemini(options: ChatOptions) {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_AI_API_KEY environment variable is not defined");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: options.model || "gemini-1.5-pro",
    generationConfig: {
      temperature: options.temperature ?? 0.7,
      maxOutputTokens: options.maxTokens ?? 500,
    },
  });

  const systemMsg = options.messages.find((m) => m.role === "system");
  const chatMessages = options.messages.filter((m) => m.role !== "system");

  const contents: { role: "user" | "model"; parts: { text: string }[] }[] = [];
  for (const msg of chatMessages) {
    contents.push({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    });
  }

  const result = await model.generateContent({
    contents,
    systemInstruction: systemMsg ? { role: "user", parts: [{ text: systemMsg.content }] } : undefined,
  });

  const response = result.response;
  const text = response.text();

  const usage = response.usageMetadata;
  const tokensUsed = usage
    ? (usage.promptTokenCount ?? 0) + (usage.candidatesTokenCount ?? 0)
    : Math.ceil(text.length / 4);

  return {
    content: text,
    tokensUsed,
    model: options.model || "gemini-1.5-pro",
  };
}

export async function streamChatWithGemini(
  options: ChatOptions,
  onChunk: (chunk: string) => void,
  onDone: (tokensUsed: number) => void
): Promise<string> {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_AI_API_KEY environment variable is not defined");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: options.model || "gemini-1.5-pro",
    generationConfig: {
      temperature: options.temperature ?? 0.7,
      maxOutputTokens: options.maxTokens ?? 500,
    },
  });

  const systemMsg = options.messages.find((m) => m.role === "system");
  const chatMessages = options.messages.filter((m) => m.role !== "system");

  const contents: { role: "user" | "model"; parts: { text: string }[] }[] = [];
  for (const msg of chatMessages) {
    contents.push({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    });
  }

  const result = await model.generateContentStream({
    contents,
    systemInstruction: systemMsg ? { role: "user", parts: [{ text: systemMsg.content }] } : undefined,
  });

  let fullContent = "";

  for await (const chunk of result.stream) {
    const text = chunk.text();
    fullContent += text;
    if (text) onChunk(text);
  }

  const usage = (await result.response).usageMetadata;
  const tokensUsed = usage
    ? (usage.promptTokenCount ?? 0) + (usage.candidatesTokenCount ?? 0)
    : Math.ceil(fullContent.length / 4);

  onDone(tokensUsed);
  return fullContent;
}
