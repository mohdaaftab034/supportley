import cron from "node-cron";
import AnalyticsEvent from "../models/AnalyticsEvent";
import logger from "../config/logger";

export function startAnalyticsRollup(): void {
  cron.schedule("0 2 * * *", async () => {
    logger.info("Running analytics rollup...");
    // Future: aggregate daily events into summary collections
    logger.info("Analytics rollup completed");
  });
}
