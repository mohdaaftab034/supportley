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
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const userSchema = new mongoose_1.Schema({
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, select: false },
    avatar: { type: String, default: null },
    bio: { type: String, maxlength: 300, default: '' },
    isEmailVerified: { type: Boolean, default: false },
    emailVerifyToken: { type: String },
    emailVerifyExpires: { type: Date },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    refreshTokens: [
        {
            token: { type: String, required: true },
            createdAt: { type: Date, default: Date.now },
            deviceInfo: { type: String, default: "" },
        },
    ],
    groqTrialUsed: { type: Number, default: 0 },
    groqTrialStarted: { type: Date },
    isTrialExpired: { type: Boolean, default: false },
    googleId: { type: String },
    githubId: { type: String },
    notificationPrefs: {
        emailNewConversation: { type: Boolean, default: true },
        emailConversationReply: { type: Boolean, default: true },
        emailLowCSAT: { type: Boolean, default: true },
        emailAllConversations: { type: Boolean, default: false },
        emailWeeklyReport: { type: Boolean, default: true },
        emailBillingAlerts: { type: Boolean, default: true },
        emailTeamUpdates: { type: Boolean, default: true },
        browserPushEnabled: { type: Boolean, default: false },
        digestFrequency: { type: String, enum: ['realtime', '15min', 'hourly', 'daily'], default: 'realtime' },
    },
}, { timestamps: true });
userSchema.index({ resetPasswordToken: 1 });
userSchema.index({ emailVerifyToken: 1 });
exports.default = mongoose_1.default.model("User", userSchema);
//# sourceMappingURL=User.js.map