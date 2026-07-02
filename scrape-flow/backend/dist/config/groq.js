"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGroqClient = getGroqClient;
const groq_sdk_1 = __importDefault(require("groq-sdk"));
const logger_1 = __importDefault(require("./logger"));
let groqClient = null;
function getGroqClient() {
    if (!groqClient) {
        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) {
            throw new Error("GROQ_API_KEY environment variable is not defined");
        }
        groqClient = new groq_sdk_1.default({ apiKey });
        logger_1.default.info("Groq client initialized");
    }
    return groqClient;
}
//# sourceMappingURL=groq.js.map