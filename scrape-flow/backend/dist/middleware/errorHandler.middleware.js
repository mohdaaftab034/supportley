"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const apiResponse_1 = require("../utils/apiResponse");
const logger_1 = __importDefault(require("../config/logger"));
function errorHandler(err, _req, res, _next) {
    logger_1.default.error("Unhandled error:", err);
    if (err.name === "ValidationError") {
        (0, apiResponse_1.sendError)(res, err.message, 400);
        return;
    }
    if (err.name === "CastError") {
        (0, apiResponse_1.sendError)(res, "Invalid ID format", 400);
        return;
    }
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        (0, apiResponse_1.sendError)(res, `Duplicate value for ${field}`, 409);
        return;
    }
    if (process.env.NODE_ENV === "production") {
        (0, apiResponse_1.sendError)(res, "Internal server error", 500);
    }
    else {
        (0, apiResponse_1.sendError)(res, err.message || "Internal server error", 500);
    }
}
//# sourceMappingURL=errorHandler.middleware.js.map