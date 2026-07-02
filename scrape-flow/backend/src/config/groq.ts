import Groq from "groq-sdk";
import logger from "./logger";

let groqClient: Groq | null = null;

export function getGroqClient(): Groq {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("GROQ_API_KEY environment variable is not defined");
    }
    groqClient = new Groq({ apiKey });
    logger.info("Groq client initialized");
  }
  return groqClient;
}
