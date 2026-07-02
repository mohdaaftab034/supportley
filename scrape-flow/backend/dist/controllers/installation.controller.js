"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDevRequests = getDevRequests;
exports.verifyInstallation = verifyInstallation;
const Chatbot_1 = __importDefault(require("../models/Chatbot"));
const apiResponse_1 = require("../utils/apiResponse");
const redis_1 = require("../config/redis");
async function getDevRequests(req, res, next) {
    try {
        const { cId } = req.params;
        const chatbot = await Chatbot_1.default.findById(cId).select("_id");
        if (!chatbot) {
            (0, apiResponse_1.sendError)(res, "Chatbot not found", 404);
            return;
        }
        const redis = (0, redis_1.getRedisClientSafe)();
        if (!redis) {
            (0, apiResponse_1.sendSuccess)(res, { requests: [] });
            return;
        }
        const key = `dev_requests:${chatbot._id}`;
        const raw = await redis.lrange(key, 0, 19);
        const requests = raw.map((r) => JSON.parse(r));
        (0, apiResponse_1.sendSuccess)(res, { requests });
    }
    catch (error) {
        next(error);
    }
}
async function verifyInstallation(req, res, next) {
    try {
        const { cId } = req.params;
        const { testUrl } = req.body;
        const chatbot = await Chatbot_1.default.findById(cId);
        if (!chatbot) {
            (0, apiResponse_1.sendError)(res, "Chatbot not found", 404);
            return;
        }
        if (!testUrl) {
            (0, apiResponse_1.sendError)(res, "URL is required", 400);
            return;
        }
        let parsedUrl;
        try {
            parsedUrl = new URL(testUrl);
        }
        catch {
            (0, apiResponse_1.sendSuccess)(res, {
                verified: false,
                message: "Invalid URL format. Please enter a complete URL including https://",
            });
            return;
        }
        const hostname = parsedUrl.hostname.toLowerCase();
        const isLocalhost = [
            "localhost", "127.0.0.1", "0.0.0.0", "::1",
        ].includes(hostname) || hostname.startsWith("192.168.") || hostname.startsWith("10.");
        if (isLocalhost) {
            (0, apiResponse_1.sendSuccess)(res, {
                verified: false,
                isLocalhost: true,
                message: "Our servers cannot reach your localhost directly (this is normal and expected).",
                hints: [
                    "Localhost verification works differently — check the browser console on your local site instead.",
                    "Look for the \uD83E\uDDDA DEV MODE badge appearing at the top of your page.",
                    "Open DevTools (F12) \u2192 Network tab \u2192 look for a request to /widget/" + chatbot.embedCode + "/config returning 200.",
                    "If you see the badge and a successful config request, your widget IS working. This Verify button is for production domains only.",
                ],
            });
            return;
        }
        let html;
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 10_000);
            const response = await fetch(parsedUrl.href, {
                signal: controller.signal,
                headers: {
                    "User-Agent": "SupportLey-Verifier/1.0 (+https://supportley.ai/bot)",
                },
                redirect: "follow",
            });
            clearTimeout(timeout);
            if (!response.ok) {
                (0, apiResponse_1.sendSuccess)(res, {
                    verified: false,
                    message: `Website returned HTTP ${response.status}. Make sure the URL is publicly accessible.`,
                });
                return;
            }
            html = await response.text();
        }
        catch (err) {
            const fetchError = err.name === "AbortError"
                ? "Request timed out after 10 seconds."
                : `Could not reach the website: ${err.message}`;
            (0, apiResponse_1.sendSuccess)(res, {
                verified: false,
                message: fetchError,
                hints: [
                    "Make sure the URL is correct and includes https://",
                    "The website must be publicly accessible from the internet.",
                    "Check that your site is not blocking automated requests (Cloudflare bot protection, etc.).",
                ],
            });
            return;
        }
        const chatbotPublicId = chatbot.embedCode || chatbot._id.toString();
        const hasWidgetScript = /cdn\.supportley\.ai\/widget\.js/i.test(html);
        const chatbotIdPattern = new RegExp(`data-chatbot-id\\s*=\\s*["']${escapeRegex(chatbotPublicId)}["']`, "i");
        const hasMatchingId = chatbotIdPattern.test(html);
        if (hasWidgetScript && hasMatchingId) {
            (0, apiResponse_1.sendSuccess)(res, {
                verified: true,
                domain: hostname,
                message: "Widget detected! Your chatbot script and ID match.",
            });
            return;
        }
        if (hasWidgetScript && !hasMatchingId) {
            (0, apiResponse_1.sendSuccess)(res, {
                verified: false,
                message: "Widget script found, but the data-chatbot-id does not match this chatbot.",
                hints: [
                    `Expected: data-chatbot-id="${chatbotPublicId}"`,
                    "Check if you copy-pasted an old or different chatbot's embed code.",
                ],
            });
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, {
            verified: false,
            message: "Widget script not found on this page.",
            hints: [
                "Make sure the <script> tag is present in the page HTML.",
                "If your site is a Single Page App (React/Vue), the script must be in index.html or the root layout.",
                "Clear any caching (CDN/browser) and try again.",
                "View page source (Ctrl+U) and search for 'supportley' to confirm it is actually there.",
            ],
        });
    }
    catch (error) {
        next(error);
    }
}
function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
//# sourceMappingURL=installation.controller.js.map