import { Response, NextFunction } from "express";
import { getAnalytics } from "../services/analytics.service";
import { sendSuccess, sendError } from "../utils/apiResponse";
import { AuthRequest } from "../types";

export async function getAnalyticsData(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { start, end, chatbotId } = req.query;

    const startDate = start ? new Date(start as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = end ? new Date(end as string) : new Date();

    const data = await getAnalytics(
      req.params.wId as string,
      startDate,
      endDate,
      chatbotId as string
    );

    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}
