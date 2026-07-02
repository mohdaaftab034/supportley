import { Request, Response, NextFunction } from "express";
import { sendError } from "../utils/apiResponse";
import logger from "../config/logger";

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction): void {
  logger.error("Unhandled error:", err);

  if (err.name === "ValidationError") {
    sendError(res, err.message, 400);
    return;
  }
  if (err.name === "CastError") {
    sendError(res, "Invalid ID format", 400);
    return;
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    sendError(res, `Duplicate value for ${field}`, 409);
    return;
  }

  if (process.env.NODE_ENV === "production") {
    sendError(res, "Internal server error", 500);
  } else {
    sendError(res, err.message || "Internal server error", 500);
  }
}
