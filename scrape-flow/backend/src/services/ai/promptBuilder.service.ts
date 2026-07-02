interface ChatbotBehavior {
  tone: string;
  customPersona?: string;
  language: string;
  botName: string;
  systemPrompt?: string;
  escalateOnKeywords: string[];
  outsideHoursMessage: string;
  timezone?: string;
  allowAIOutsideHours?: boolean;
  schedule?: WeeklyScheduleItem[];
  multiLanguage?: boolean;
}

interface WeeklyScheduleItem {
  day: string;
  start: string;
  end: string;
  enabled: boolean;
}

const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

export function isWithinBusinessHours(
  schedule: WeeklyScheduleItem[] | undefined,
  timezone: string = "UTC",
): boolean {
  if (!schedule || schedule.length === 0) return true;

  try {
    const now = new Date();
    const dayName = DAY_NAMES[now.getDay()];
    const daySchedule = schedule.find((s) => s.day?.toLowerCase() === dayName);

    if (!daySchedule || !daySchedule.enabled) return false;

    const timeStr = now.toLocaleTimeString("en-US", {
      timeZone: timezone,
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    });

    const [currentHour, currentMin] = timeStr.split(":").map(Number);
    const currentMinutes = currentHour * 60 + currentMin;

    const [openHour, openMin] = (daySchedule.start || "09:00").split(":").map(Number);
    const [closeHour, closeMin] = (daySchedule.end || "18:00").split(":").map(Number);

    const openMinutes = openHour * 60 + openMin;
    const closeMinutes = closeHour * 60 + closeMin;

    return currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
  } catch {
    return true;
  }
}

export function buildSystemPrompt(
  behavior: any,
  knowledgeContext: string,
  currentTime: string,
  isBusinessHours: boolean,
): string {
  const botName = behavior.botName || "SupportLey AI";
  const tone = behavior.tone || "friendly";
  const language = behavior.language || "English";

  const toneMap: Record<string, string> = {
    friendly: "friendly and warm",
    professional: "professional and formal",
    concise: "brief and to the point",
    technical: "technical and detailed",
  };

  const toneDesc = toneMap[tone] ?? "helpful";

  let prompt = "";

  if (behavior.systemPrompt && behavior.systemPrompt.trim().length > 20) {
    prompt = behavior.systemPrompt
      .replace("{{company_name}}", behavior.companyName || botName)
      .replace("{{bot_name}}", botName)
      .replace("{{knowledge_context}}", knowledgeContext || "No specific knowledge available.")
      .replace("{{date}}", currentTime)
      .slice(0, 1200);

    if (behavior.customPersona && behavior.customPersona.trim().length > 0) {
      prompt += `\n\nPersona: ${behavior.customPersona.trim().slice(0, 400)}`;
    }
  } else {
    prompt = `You are ${botName}, a ${toneDesc} customer support assistant.`;

    if (behavior.customPersona && behavior.customPersona.trim().length > 0) {
      prompt += `\nPersona: ${behavior.customPersona.trim().slice(0, 400)}`;
    }

    if (!isBusinessHours) {
      prompt += ` Note: It's currently outside business hours.`;
    }

    if (knowledgeContext) {
      prompt += `\n\nRelevant knowledge:\n${knowledgeContext}`;
    }

    prompt += `\n\nRules:
- Answer only from the knowledge provided above when relevant
- If unsure, say so honestly and offer human assistance
- Keep responses concise (2-4 sentences max unless detail needed)`;

    if (behavior.escalateOnKeywords?.length > 0) {
      prompt += `\n- If user mentions: ${behavior.escalateOnKeywords.slice(0, 5).join(", ")} → suggest human agent`;
    }
  }

  if (behavior.multiLanguage) {
    prompt += `\n\nIMPORTANT: Detect the language of the user's message and respond ONLY in that same language. The knowledge base may contain content in other languages but always reply in the language the user is currently using.`;
  } else {
    prompt += `\n\nIMPORTANT: Always respond in ${language} only. Never respond in any other language, even if the user writes in a different language or the knowledge base content is in a different language.`;
  }

  return prompt;
}
