import dotenv from "dotenv";
dotenv.config();

import http from "http";
import app from "./app";
import { connectDB } from "./config/db";
import { connectRedis } from "./config/redis";
import { configureCloudinary } from "./config/cloudinary";
import { initSocket } from "./socket/socket";
import { startAnalyticsRollup } from "./workers/analyticsRollup.worker";
import logger from "./config/logger";

const PORT = parseInt(process.env.PORT || "5000", 10);

async function start(): Promise<void> {
  try {
    await connectDB();
    connectRedis();
    configureCloudinary();

    const httpServer = http.createServer(app);
    initSocket(httpServer);

    startAnalyticsRollup();

    httpServer.on("error", (error: NodeJS.ErrnoException) => {
      if (error.code === "EADDRINUSE") {
        logger.error(`Port ${PORT} is already in use. Please stop the existing process on port ${PORT} or set a different PORT in .env`);
        process.exit(1);
      } else {
        logger.error("Server error:", error);
        process.exit(1);
      }
    });

    httpServer.listen(PORT, () => {
      logger.info(`Server running on port ${PORT} in ${process.env.NODE_ENV || "development"} mode`);
      logger.info(`Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
}

start();
