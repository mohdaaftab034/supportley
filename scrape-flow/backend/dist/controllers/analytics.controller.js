"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAnalyticsData = getAnalyticsData;
const analytics_service_1 = require("../services/analytics.service");
const apiResponse_1 = require("../utils/apiResponse");
async function getAnalyticsData(req, res, next) {
    try {
        const { start, end, chatbotId } = req.query;
        const startDate = start ? new Date(start) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const endDate = end ? new Date(end) : new Date();
        const data = await (0, analytics_service_1.getAnalytics)(req.params.wId, startDate, endDate, chatbotId);
        (0, apiResponse_1.sendSuccess)(res, data);
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=analytics.controller.js.map