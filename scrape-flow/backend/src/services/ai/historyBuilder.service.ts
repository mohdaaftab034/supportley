import Message from "../../models/Message";
import { AIMessage } from "./aiRouter.service";

export async function buildConversationHistory(
  conversationId: string,
  contextMemory: number = 6,
  maxTokenBudget: number = 400,
): Promise<AIMessage[]> {
  const messages = await Message.find({
    conversationId,
    isPrivateNote: false,
    type: "text",
    sender: { $in: ["user", "bot", "agent"] },
  })
    .sort({ createdAt: -1 })
    .limit(contextMemory)
    .select("content sender createdAt")
    .lean();

  messages.reverse();

  const history: AIMessage[] = [];
  let totalTokens = 0;

  for (const msg of messages) {
    const tokens = Math.ceil(msg.content.length / 4);
    if (totalTokens + tokens > maxTokenBudget) break;

    history.push({
      role: msg.sender === "user" ? "user" : "assistant",
      content: msg.content.slice(0, 500),
    });

    totalTokens += tokens;
  }

  return history;
}
