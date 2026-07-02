"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.trackEvent = trackEvent;
exports.getAnalytics = getAnalytics;
const mongoose_1 = require("mongoose");
const AnalyticsEvent_1 = __importDefault(require("../models/AnalyticsEvent"));
async function trackEvent(workspaceId, chatbotId, eventType, value, metadata) {
    await AnalyticsEvent_1.default.create({
        workspaceId,
        chatbotId,
        eventType,
        value,
        metadata,
        date: new Date(),
    });
}
async function getAnalytics(workspaceId, startDate, endDate, chatbotId) {
    const matchStage = {
        workspaceId: new mongoose_1.Types.ObjectId(workspaceId),
        date: { $gte: startDate, $lte: endDate },
    };
    if (chatbotId)
        matchStage.chatbotId = new mongoose_1.Types.ObjectId(chatbotId);
    const dailyVolume = await AnalyticsEvent_1.default.aggregate([
        { $match: { ...matchStage, eventType: "conversation_started" } },
        {
            $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
                total: { $sum: 1 },
            },
        },
        { $sort: { _id: 1 } },
    ]);
    const csatData = await AnalyticsEvent_1.default.aggregate([
        { $match: { ...matchStage, eventType: "csat_submitted" } },
        { $group: { _id: null, avg: { $avg: "$value" }, count: { $sum: 1 } } },
    ]);
    const [started, resolved] = await Promise.all([
        AnalyticsEvent_1.default.countDocuments({
            ...matchStage,
            eventType: "conversation_started",
        }),
        AnalyticsEvent_1.default.countDocuments({
            ...matchStage,
            eventType: "conversation_resolved",
        }),
    ]);
    const responseTimeData = await AnalyticsEvent_1.default.aggregate([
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
//# sourceMappingURL=analytics.service.js.map