import { Types } from "mongoose";
import AnalyticsEvent from "../models/AnalyticsEvent";
import { AnalyticsEventType } from "../types";

export async function trackEvent(
  workspaceId: string,
  chatbotId: string,
  eventType: AnalyticsEventType,
  value?: number,
  metadata?: Record<string, any>
): Promise<void> {
  await AnalyticsEvent.create({
    workspaceId,
    chatbotId,
    eventType,
    value,
    metadata,
    date: new Date(),
  });
}

export async function getAnalytics(
  workspaceId: string,
  startDate: Date,
  endDate: Date,
  chatbotId?: string
) {
  const matchStage: any = {
    workspaceId: new Types.ObjectId(workspaceId),
    date: { $gte: startDate, $lte: endDate },
  };
  if (chatbotId) matchStage.chatbotId = new Types.ObjectId(chatbotId);

  const dailyVolume = await AnalyticsEvent.aggregate([
    { $match: { ...matchStage, eventType: "conversation_started" } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
        total: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const csatData = await AnalyticsEvent.aggregate([
    { $match: { ...matchStage, eventType: "csat_submitted" } },
    { $group: { _id: null, avg: { $avg: "$value" }, count: { $sum: 1 } } },
  ]);

  const [started, resolved] = await Promise.all([
    AnalyticsEvent.countDocuments({
      ...matchStage,
      eventType: "conversation_started",
    }),
    AnalyticsEvent.countDocuments({
      ...matchStage,
      eventType: "conversation_resolved",
    }),
  ]);

  const responseTimeData = await AnalyticsEvent.aggregate([
    {
      $match: {
        ...matchStage,
        eventType: "message_sent",
        "metadata.isFirstResponse": true,
      },
    },
    { $group: { _id: null, avgMs: { $avg: "$value" } } },
  ]);

  return {
    dailyVolume,
    csat: {
      average: csatData[0]?.avg ?? 0,
      count: csatData[0]?.count ?? 0,
    },
    resolutionRate: started > 0 ? ((resolved / started) * 100).toFixed(1) : "0",
    avgResponseTimeMs: responseTimeData[0]?.avgMs ?? 0,
    totalConversations: started,
    totalResolved: resolved,
  };
}
