import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import Chatbot from "../models/Chatbot";
import { sendSuccess, sendError } from "../utils/apiResponse";
import { getRedisClientSafe } from "../config/redis";

export async function getDevRequests(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { cId } = req.params;

    const chatbot = await Chatbot.findById(cId).select("_id");
    if (!chatbot) {
      sendError(res, "Chatbot not found", 404);
      return;
    }

    const redis = getRedisClientSafe();
    if (!redis) {
      sendSuccess(res, { requests: [] });
      return;
    }

    const key = `dev_requests:${chatbot._id}`;
    const raw = await redis.lrange(key, 0, 19);

    const requests = raw.map((r: string) => JSON.parse(r));

    sendSuccess(res, { requests });
  } catch (error) {
    next(error);
  }
}

export async function verifyInstallation(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { cId } = req.params;
    const { testUrl } = req.body;

    const chatbot = await Chatbot.findById(cId);
    if (!chatbot) {
      sendError(res, "Chatbot not found", 404);
      return;
    }

    if (!testUrl) {
      sendError(res, "URL is required", 400);
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(testUrl);
    } catch {
      sendSuccess(res, {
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
      sendSuccess(res, {
        verified: false,
        isLocalhost: true,
        message: "Our servers cannot reach your localhost directly (this is normal and expected).",
        hints: [
          "Localhost verification works differently — check the browser console on your local site instead.",
          "Look for the \uD83E\uDDDA DEV MODE badge appearing at the top of your page.",
          "Open DevTools (F12) \u2192 Network tab \u2192 look for a request to /widget/"+chatbot.embedCode+"/config returning 200.",
          "If you see the badge and a successful config request, your widget IS working. This Verify button is for production domains only.",
        ],
      });
      return;
    }

    let html: string;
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
        sendSuccess(res, {
          verified: false,
          message: `Website returned HTTP ${response.status}. Make sure the URL is publicly accessible.`,
        });
        return;
      }

      html = await response.text();
    } catch (err: any) {
      const fetchError = err.name === "AbortError"
        ? "Request timed out after 10 seconds."
        : `Could not reach the website: ${err.message}`;

      sendSuccess(res, {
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
    const chatbotIdPattern = new RegExp(
      `data-chatbot-id\\s*=\\s*["']${escapeRegex(chatbotPublicId)}["']`,
      "i",
    );
    const hasMatchingId = chatbotIdPattern.test(html);

    if (hasWidgetScript && hasMatchingId) {
      sendSuccess(res, {
        verified: true,
        domain: hostname,
        message: "Widget detected! Your chatbot script and ID match.",
      });
      return;
    }

    if (hasWidgetScript && !hasMatchingId) {
      sendSuccess(res, {
        verified: false,
        message: "Widget script found, but the data-chatbot-id does not match this chatbot.",
        hints: [
          `Expected: data-chatbot-id="${chatbotPublicId}"`,
          "Check if you copy-pasted an old or different chatbot's embed code.",
        ],
      });
      return;
    }

    sendSuccess(res, {
      verified: false,
      message: "Widget script not found on this page.",
      hints: [
        "Make sure the <script> tag is present in the page HTML.",
        "If your site is a Single Page App (React/Vue), the script must be in index.html or the root layout.",
        "Clear any caching (CDN/browser) and try again.",
        "View page source (Ctrl+U) and search for 'supportley' to confirm it is actually there.",
      ],
    });
  } catch (error) {
    next(error);
  }
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
