import Anthropic from "@anthropic-ai/sdk";

interface ChatOptions {
  system?: string;
  messages: { role: "user" | "assistant"; content: string }[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export async function chatWithAnthropic(options: ChatOptions) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY environment variable is not defined");
  }

  const anthropic = new Anthropic({ apiKey });

  const response = await anthropic.messages.create({
    model: options.model || "claude-3-5-sonnet-20241022",
    system: options.system,
    messages: options.messages as Anthropic.MessageParam[],
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens ?? 500,
  });

  let content = "";
  for (const block of response.content) {
    if (block.type === "text") content += block.text;
  }

  return {
    content,
    tokensUsed: (response.usage?.input_tokens ?? 0) + (response.usage?.output_tokens ?? 0),
    model: response.model,
  };
}

export async function streamChatWithAnthropic(
  options: ChatOptions,
  onChunk: (chunk: string) => void,
  onDone: (tokensUsed: number) => void
): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY environment variable is not defined");
  }

  const anthropic = new Anthropic({ apiKey });

  const stream = await anthropic.messages.create({
    model: options.model || "claude-3-5-sonnet-20241022",
    system: options.system,
    messages: options.messages as Anthropic.MessageParam[],
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens ?? 500,
    stream: true,
  });

  let fullContent = "";
  let totalTokens = 0;

  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta && "text" in event.delta) {
      fullContent += event.delta.text;
      onChunk(event.delta.text);
    }
    if (event.type === "message_delta" && event.usage) {
      totalTokens = event.usage.output_tokens;
    }
  }

  onDone(totalTokens);
  return fullContent;
}
