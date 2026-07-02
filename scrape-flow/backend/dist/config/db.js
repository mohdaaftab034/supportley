"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = connectDB;
const mongoose_1 = __importDefault(require("mongoose"));
const logger_1 = __importDefault(require("./logger"));
async function connectDB() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error("MONGODB_URI environment variable is not defined");
    }
    try {
        await mongoose_1.default.connect(uri);
        logger_1.default.info("MongoDB connected successfully");
        mongoose_1.default.connection.on("error", (err) => {
            logger_1.default.error("MongoDB connection error:", err);
        });
        mongoose_1.default.connection.on("disconnected", () => {
            logger_1.default.warn("MongoDB disconnected");
        });
    }
    catch (error) {
        logger_1.default.error("MongoDB connection failed:", error);
        process.exit(1);
    }
}
//# sourceMappingURL=db.js.map