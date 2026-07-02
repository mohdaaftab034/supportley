"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const http_1 = __importDefault(require("http"));
const app_1 = __importDefault(require("./app"));
const db_1 = require("./config/db");
const redis_1 = require("./config/redis");
const cloudinary_1 = require("./config/cloudinary");
const socket_1 = require("./socket/socket");
const analyticsRollup_worker_1 = require("./workers/analyticsRollup.worker");
const logger_1 = __importDefault(require("./config/logger"));
const PORT = parseInt(process.env.PORT || "5000", 10);
async function start() {
    try {
        await (0, db_1.connectDB)();
        (0, redis_1.connectRedis)();
        (0, cloudinary_1.configureCloudinary)();
        const httpServer = http_1.default.createServer(app_1.default);
        (0, socket_1.initSocket)(httpServer);
        (0, analyticsRollup_worker_1.startAnalyticsRollup)();
        httpServer.on("error", (error) => {
            if (error.code === "EADDRINUSE") {
                logger_1.default.error(`Port ${PORT} is already in use. Please stop the existing process on port ${PORT} or set a different PORT in .env`);
                process.exit(1);
            }
            else {
                logger_1.default.error("Server error:", error);
                process.exit(1);
            }
        });
        httpServer.listen(PORT, () => {
            logger_1.default.info(`Server running on port ${PORT} in ${process.env.NODE_ENV || "development"} mode`);
            logger_1.default.info(`Health check: http://localhost:${PORT}/api/health`);
        });
    }
    catch (error) {
        logger_1.default.error("Failed to start server:", error);
        process.exit(1);
    }
}
start();
//# sourceMappingURL=server.js.map