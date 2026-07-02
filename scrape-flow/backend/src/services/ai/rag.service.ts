import KnowledgeChunk from "../../models/KnowledgeChunk";
import Message from "../../models/Message";
import { buildConversationHistory } from "./historyBuilder.service";
import { buildSystemPrompt, isWithinBusinessHours } from "./promptBuilder.service";
import { DEFAULT_SYSTEM_PROMPT } from "../../config/constants";
import { AIMessage } from "./aiRouter.service";

export async function retrieveRelevantContext(
  chatbotId: string,
  query: string,
  maxChunks = 5,
  maxTokens = 2000
): Promise<string> {
  const chunks = await KnowledgeChunk.find(
    {
      chatbotId,
      $text: { $search: query },
    },
    { score: { $meta: "textScore" }, content: 1, pageTitle: 1, pageUrl: 1 }
  )
    .sort({ score: { $meta: "textScore" } })
    .limit(maxChunks);

  if (chunks.length === 0) return "";

  let context = "";
  let tokenCount = 0;

  for (const chunk of chunks) {
    const chunkText = chunk.pageTitle
      ? `[${chunk.pageTitle}]\n${chunk.content}\n\n`
      : `${chunk.content}\n\n`;

    const estimatedTokens = Math.ceil(chunkText.length / 4);
    if (tokenCount + estimatedTokens > maxTokens) break;

    context += chunkText;
    tokenCount += estimatedTokens;
  }

  return context.trim();
}

export async function retrieveRelevantChunks(
  chatbotId: string,
  userQuery: string,
  maxTokenBudget: number = 800,
): Promise<{ context: string; chunksUsed: number }> {
  const cleanQuery = userQuery
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim();

  if (cleanQuery.length < 3) {
    return { context: "", chunksUsed: 0 };
  }

  const chunks = await KnowledgeChunk.find(
    {
      chatbotId,
      $text: { $search: cleanQuery },
    },
    {
      score: { $meta: "textScore" },
      content: 1,
      pageTitle: 1,
      tokenCount: 1,
    }
  )
    .sort({ score: { $meta: "textScore" } })
    .limit(8)
    .lean();

  if (chunks.length === 0) {
    return { context: "", chunksUsed: 0 };
  }

  let context = "";
  let totalTokens = 0;
  let chunksUsed = 0;

  for (const chunk of chunks) {
    const chunkTokens = chunk.tokenCount ?? Math.ceil(chunk.content.length / 4);
    if (totalTokens + chunkTokens > maxTokenBudget) break;

    const prefix = chunk.pageTitle ? `[${chunk.pageTitle}]\n` : "";
    context += `${prefix}${chunk.content}\n\n`;
    totalTokens += chunkTokens;
    chunksUsed++;
  }

  return { context: context.trim(), chunksUsed };
}

async function buildMessageBodyFallback(
  conversation: any,
  chatbot: any,
  userMessage: string,
  contextMemory = 10
): Promise<AIMessage[]> {
  const recentMessages = await Message.find({
    conversationId: conversation._id,
    isPrivateNote: false,
  })
    .sort({ createdAt: -1 })
    .limit(contextMemory)
    .lean();

  const knowledgeContext = await retrieveRelevantContext(
    chatbot._id.toString(),
    userMessage
  );

  const systemPromptContent = (chatbot.behavior.systemPrompt || DEFAULT_SYSTEM_PROMPT)
    .replace("{{company_name}}", chatbot.name)
    .replace("{{knowledge_context}}", knowledgeContext || "No knowledge base configured.")
    .replace("{{date}}", new Date().toLocaleDateString())
    .replace("{{language}}", chatbot.behavior.multiLanguage
      ? "Detect the language of the user's message and respond in that same language."
      : chatbot.behavior.language || "en");

  const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
    { role: "system", content: systemPromptContent },
  ];

  for (const msg of recentMessages.reverse()) {
    messages.push({
      role: msg.sender === "user" ? "user" : "assistant",
      content: msg.content,
    });
  }

  messages.push({ role: "user", content: userMessage });

  return messages;
}

export async function buildAIMessages(
  conversation: any,
  chatbot: any,
  userMessage: string,
  contextMemory = 6
): Promise<AIMessage[]> {
  try {
    const knowledgeResult = await retrieveRelevantChunks(
      chatbot._id.toString(),
      userMessage,
      800
    );

    const now = new Date();
    const timeStr = now.toLocaleDateString("en-US", {
      timeZone: chatbot.behavior.timezone || "UTC",
      dateStyle: "full",
    });

    const inBusinessHours = isWithinBusinessHours(
      chatbot.behavior.schedule,
      chatbot.behavior.timezone || "UTC"
    );

    const systemPrompt = buildSystemPrompt(
      chatbot.behavior,
      knowledgeResult.context,
      timeStr,
      inBusinessHours
    );

    const memLimit = chatbot.behavior.contextMemory || contextMemory;
    const history = await buildConversationHistory(
      conversation._id.toString(),
      memLimit,
      400
    );

    const messages: AIMessage[] = [
      { role: "system", content: systemPrompt },
      ...history,
      { role: "user", content: userMessage },
    ];

    return messages;
  } catch {
    return buildMessageBodyFallback(conversation, chatbot, userMessage, contextMemory);
  }
}
