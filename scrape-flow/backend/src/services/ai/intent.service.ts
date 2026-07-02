interface IntentResult {
  isEscalation: boolean;
  confidence: number;
  detectedKeywords: string[];
}

export function detectIntent(
  message: string,
  escalationKeywords: string[]
): IntentResult {
  const lower = message.toLowerCase();
  const detectedKeywords = escalationKeywords.filter((kw) =>
    lower.includes(kw.toLowerCase())
  );

  if (detectedKeywords.length === 0) {
    return { isEscalation: false, confidence: 0, detectedKeywords: [] };
  }

  return {
    isEscalation: true,
    confidence: detectedKeywords.length > 2 ? 0.9 : 0.7,
    detectedKeywords,
  };
}
