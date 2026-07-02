"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPreferences = getPreferences;
exports.updatePreferences = updatePreferences;
exports.sendTestPush = sendTestPush;
const User_1 = __importDefault(require("../models/User"));
const apiResponse_1 = require("../utils/apiResponse");
const PREF_FIELDS = [
    "emailNewConversation", "emailConversationReply", "emailLowCSAT",
    "emailAllConversations", "emailWeeklyReport", "emailBillingAlerts",
    "emailTeamUpdates", "browserPushEnabled", "digestFrequency",
];
function getDefaultPrefs() {
    return {
        emailNewConversation: true,
        emailConversationReply: true,
        emailLowCSAT: true,
        emailAllConversations: false,
        emailWeeklyReport: true,
        emailBillingAlerts: true,
        emailTeamUpdates: true,
        browserPushEnabled: false,
        digestFrequency: "realtime",
    };
}
async function getPreferences(req, res, next) {
    try {
        const user = await User_1.default.findById(req.user?.userId).select("notificationPrefs").lean();
        (0, apiResponse_1.sendSuccess)(res, user?.notificationPrefs ?? getDefaultPrefs());
    }
    catch (error) {
        next(error);
    }
}
async function updatePreferences(req, res, next) {
    try {
        const updates = {};
        for (const field of PREF_FIELDS) {
            if (req.body[field] !== undefined) {
                updates[`notificationPrefs.${field}`] = req.body[field];
            }
        }
        if (Object.keys(updates).length === 0) {
            (0, apiResponse_1.sendError)(res, "No valid fields provided", 400);
            return;
        }
        if (req.body.digestFrequency &&
            !["realtime", "15min", "hourly", "daily"].includes(req.body.digestFrequency)) {
            (0, apiResponse_1.sendError)(res, "Invalid digest frequency", 400);
            return;
        }
        const user = await User_1.default.findByIdAndUpdate(req.user?.userId, { $set: updates }, { new: true }).select("notificationPrefs");
        (0, apiResponse_1.sendSuccess)(res, { ...user.notificationPrefs, message: "Notification preferences saved" });
    }
    catch (error) {
        next(error);
    }
}
async function sendTestPush(req, res, next) {
    try {
        const { emitToUser } = await Promise.resolve().then(() => __importStar(require("../socket/socket")));
        emitToUser(req.user?.userId, "notification:test", {
            title: "Test Notification",
            body: "Your browser notifications are working correctly!",
            icon: "/logo.png",
        });
        (0, apiResponse_1.sendSuccess)(res, { message: "Test notification sent" });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=notifications.controller.js.map