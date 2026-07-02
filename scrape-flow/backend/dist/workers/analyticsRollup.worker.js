"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startAnalyticsRollup = startAnalyticsRollup;
const node_cron_1 = __importDefault(require("node-cron"));
const logger_1 = __importDefault(require("../config/logger"));
function startAnalyticsRollup() {
    node_cron_1.default.schedule("0 2 * * *", async () => {
        logger_1.default.info("Running analytics rollup...");
        // Future: aggregate daily events into summary collections
        logger_1.default.info("Analytics rollup completed");
    });
}
//# sourceMappingURL=analyticsRollup.worker.js.map