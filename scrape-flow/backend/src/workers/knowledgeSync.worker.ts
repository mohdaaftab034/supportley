import Queue from "bull";
import KnowledgeSource from "../models/KnowledgeSource";
import { crawlWebsite } from "../services/knowledge/crawler.service";
import logger from "../config/logger";

const knowledgeSyncQueue = new Queue("knowledge-sync", process.env.REDIS_URL || "redis://localhost:6379");

knowledgeSyncQueue.process(async (job) => {
  const { sourceId } = job.data;
  logger.info(`Processing knowledge sync for source: ${sourceId}`);

  const source = await KnowledgeSource.findById(sourceId);
  if (!source) {
    throw new Error(`Knowledge source ${sourceId} not found`);
  }

  if (source.type === "website" && source.url) {
    await crawlWebsite(sourceId, source.url, source.crawlSettings || {
      maxDepth: 2,
      includePaths: [],
      excludePaths: [],
    });
  }
});

export async function queueKnowledgeSync(sourceId: string): Promise<void> {
  await knowledgeSyncQueue.add(
    { sourceId },
    {
      attempts: 3,
      backoff: { type: "exponential", delay: 5000 },
      removeOnComplete: true,
    }
  );
}

export default knowledgeSyncQueue;
