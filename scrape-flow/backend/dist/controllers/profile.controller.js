"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfile = getProfile;
exports.updateProfile = updateProfile;
exports.uploadAvatar = uploadAvatar;
exports.removeAvatar = removeAvatar;
exports.resendVerification = resendVerification;
exports.changePassword = changePassword;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = __importDefault(require("crypto"));
const User_1 = __importDefault(require("../models/User"));
const email_service_1 = require("../services/email.service");
const apiResponse_1 = require("../utils/apiResponse");
async function getProfile(req, res, next) {
    try {
        const user = await User_1.default.findById(req.user?.userId)
            .select("name email avatar bio isEmailVerified createdAt")
            .lean();
        if (!user) {
            (0, apiResponse_1.sendError)(res, "User not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, {
            fullName: user.name,
            email: user.email,
            avatar: user.avatar,
            bio: user.bio || "",
            emailVerified: user.isEmailVerified,
            memberSince: user.createdAt,
        });
    }
    catch (error) {
        next(error);
    }
}
async function updateProfile(req, res, next) {
    try {
        const { fullName, bio } = req.body;
        const update = {};
        if (fullName !== undefined) {
            if (fullName.trim().length < 2) {
                (0, apiResponse_1.sendError)(res, "Name must be at least 2 characters", 400);
                return;
            }
            update.name = fullName.trim();
        }
        if (bio !== undefined) {
            if (bio.length > 300) {
                (0, apiResponse_1.sendError)(res, "Bio max 300 characters", 400);
                return;
            }
            update.bio = bio.trim();
        }
        const user = await User_1.default.findByIdAndUpdate(req.user?.userId, update, { new: true })
            .select("name email avatar bio isEmailVerified createdAt");
        (0, apiResponse_1.sendSuccess)(res, {
            fullName: user.name,
            bio: user.bio,
            message: "Profile updated successfully",
        });
    }
    catch (error) {
        next(error);
    }
}
async function uploadAvatar(req, res, next) {
    try {
        if (!req.file) {
            (0, apiResponse_1.sendError)(res, "No file uploaded", 400);
            return;
        }
        const avatarUrl = req.file.path;
        const user = await User_1.default.findByIdAndUpdate(req.user?.userId, { avatar: avatarUrl }, { new: true }).select("avatar");
        (0, apiResponse_1.sendSuccess)(res, { avatar: user.avatar, message: "Avatar updated" });
    }
    catch (error) {
        next(error);
    }
}
async function removeAvatar(req, res, next) {
    try {
        await User_1.default.findByIdAndUpdate(req.user?.userId, { avatar: null });
        (0, apiResponse_1.sendSuccess)(res, { message: "Avatar removed" });
    }
    catch (error) {
        next(error);
    }
}
async function resendVerification(req, res, next) {
    try {
        const user = await User_1.default.findById(req.user?.userId);
        if (!user) {
            (0, apiResponse_1.sendError)(res, "User not found", 404);
            return;
        }
        if (user.isEmailVerified) {
            (0, apiResponse_1.sendError)(res, "Email already verified", 400);
            return;
        }
        const token = crypto_1.default.randomBytes(32).toString("hex");
        user.emailVerifyToken = token;
        user.emailVerifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
        await user.save();
        await (0, email_service_1.sendEmail)(user.email, "Verify your SupportLey email", `
        <p>Click below to verify your email address:</p>
        <a href="${process.env.FRONTEND_URL}/verify-email/${token}"
           style="display:inline-block;padding:12px 24px;background:#6366f1;
                  color:white;text-decoration:none;border-radius:8px;">
          Verify Email
        </a>
      `);
        (0, apiResponse_1.sendSuccess)(res, { message: "Verification email sent" });
    }
    catch (error) {
        next(error);
    }
}
async function changePassword(req, res, next) {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            (0, apiResponse_1.sendError)(res, "Both passwords required", 400);
            return;
        }
        if (newPassword.length < 8) {
            (0, apiResponse_1.sendError)(res, "New password must be at least 8 characters", 400);
            return;
        }
        const user = await User_1.default.findById(req.user?.userId).select("+password");
        if (!user) {
            (0, apiResponse_1.sendError)(res, "User not found", 404);
            return;
        }
        const isMatch = await bcryptjs_1.default.compare(currentPassword, user.password);
        if (!isMatch) {
            (0, apiResponse_1.sendError)(res, "Current password is incorrect", 401);
            return;
        }
        user.password = await bcryptjs_1.default.hash(newPassword, 12);
        user.refreshTokens = [];
        await user.save();
        (0, apiResponse_1.sendSuccess)(res, { message: "Password changed. Please log in again on other devices." });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=profile.controller.js.map