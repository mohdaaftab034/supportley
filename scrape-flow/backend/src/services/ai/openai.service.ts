import OpenAI from "openai";

interface ChatOptions {
  messages: { role: "system" | "user" | "assistant"; content: string }[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export async function chatWithOpenAI(options: ChatOptions) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY environment variable is not defined");
  }

  const openai = new OpenAI({ apiKey });

  const response = await openai.chat.completions.create({
    model: options.model || "gpt-4o-mini",
    messages: options.messages,
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens ?? 500,
    stream: false,
  });

  return {
    content: response.choices[0]?.message?.content || "",
    tokensUsed: response.usage?.total_tokens ?? 0,
    model: response.model,
    finishReason: response.choices[0]?.finish_reason,
  };
}

export async function streamChatWithOpenAI(
  options: ChatOptions,
  onChunk: (chunk: string) => void,
  onDone: (tokensUsed: number) => void
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY environment variable is not defined");
  }

  const openai = new OpenAI({ apiKey });

  const stream = await openai.chat.completions.create({
    model: options.model || "gpt-4o-mini",
    messages: options.messages,
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens ?? 500,
    stream: true,
  });

  let fullContent = "";
  let tokensUsed = 0;

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content || "";
    fullContent += delta;
    if (delta) onChunk(delta);
    if (chunk.usage) {
      tokensUsed = chunk.usage.total_tokens;
    }
  }

  onDone(tokensUsed || Math.ceil(fullContent.length / 4));
  return fullContent;
}
