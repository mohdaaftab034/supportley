"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.logout = logout;
exports.refreshToken = refreshToken;
exports.forgotPassword = forgotPassword;
exports.resetPassword = resetPassword;
exports.verifyEmail = verifyEmail;
exports.getMe = getMe;
exports.updateMe = updateMe;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = __importDefault(require("crypto"));
const User_1 = __importDefault(require("../models/User"));
const Workspace_1 = __importDefault(require("../models/Workspace"));
const Chatbot_1 = __importDefault(require("../models/Chatbot"));
const TeamMember_1 = __importDefault(require("../models/TeamMember"));
const jwt_1 = require("../utils/jwt");
const apiResponse_1 = require("../utils/apiResponse");
const slugify_1 = require("../utils/slugify");
const email_service_1 = require("../services/email.service");
const constants_1 = require("../config/constants");
async function register(req, res, next) {
    try {
        const { name, email, password } = req.validatedBody;
        const existing = await User_1.default.findOne({ email });
        if (existing) {
            (0, apiResponse_1.sendError)(res, "Email already registered", 409);
            return;
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, constants_1.BCRYPT_ROUNDS);
        const emailVerifyToken = crypto_1.default.randomBytes(32).toString("hex");
        const user = await User_1.default.create({
            name,
            email,
            password: hashedPassword,
            emailVerifyToken,
            emailVerifyExpires: new Date(Date.now() + constants_1.TOKEN_EXPIRY.emailVerify),
            groqTrialStarted: new Date(),
        });
        const workspace = await Workspace_1.default.create({
            name: `${name}'s Workspace`,
            slug: (0, slugify_1.generateUniqueSlug)(name),
            owner: user._id,
        });
        await TeamMember_1.default.create({
            workspaceId: workspace._id,
            userId: user._id,
            role: "owner",
            joinedAt: new Date(),
        });
        const chatbot = await Chatbot_1.default.create({
            workspaceId: workspace._id,
            name: `${workspace.name} Bot`,
            embedCode: crypto_1.default.randomBytes(16).toString("hex"),
            allowedDomains: [],
        });
        try {
            await (0, email_service_1.sendVerificationEmail)(email, emailVerifyToken);
        }
        catch {
            // Non-blocking
        }
        const accessToken = (0, jwt_1.signAccessToken)({ userId: user._id.toString(), workspaceId: workspace._id.toString(), role: "owner" });
        const refreshToken = (0, jwt_1.signRefreshToken)({ userId: user._id.toString() });
        user.refreshTokens.push({ token: refreshToken, createdAt: new Date(), deviceInfo: req.headers["user-agent"] || "" });
        await user.save();
        (0, apiResponse_1.sendSuccess)(res, {
            accessToken,
            refreshToken,
            user: { id: user._id, name: user.name, email: user.email },
            workspace: { id: workspace._id, name: workspace.name, slug: workspace.slug },
            chatbot: { id: chatbot._id, name: chatbot.name },
        }, 201);
    }
    catch (error) {
        next(error);
    }
}
async function login(req, res, next) {
    try {
        const { email, password } = req.validatedBody;
        const user = await User_1.default.findOne({ email }).select("+password");
        if (!user || !(await bcryptjs_1.default.compare(password, user.password))) {
            (0, apiResponse_1.sendError)(res, "Invalid email or password", 401);
            return;
        }
        const workspace = await Workspace_1.default.findOne({ owner: user._id });
        const member = await TeamMember_1.default.findOne({ userId: user._id });
        const accessToken = (0, jwt_1.signAccessToken)({
            userId: user._id.toString(),
            workspaceId: workspace?._id.toString() || member?.workspaceId.toString(),
            role: member?.role || "owner",
        });
        const refreshToken = (0, jwt_1.signRefreshToken)({ userId: user._id.toString() });
        user.refreshTokens.push({ token: refreshToken, createdAt: new Date(), deviceInfo: req.headers["user-agent"] || "" });
        if (user.refreshTokens.length > 10) {
            user.refreshTokens = user.refreshTokens.slice(-10);
        }
        await user.save();
        (0, apiResponse_1.sendSuccess)(res, { accessToken, refreshToken, user: { id: user._id, name: user.name, email: user.email } });
    }
    catch (error) {
        next(error);
    }
}
async function logout(req, res, next) {
    try {
        const { refreshToken } = req.body;
        if (refreshToken) {
            await User_1.default.updateOne({ _id: req.user?.userId }, { $pull: { "refreshTokens": { token: refreshToken } } });
        }
        (0, apiResponse_1.sendSuccess)(res, { message: "Logged out successfully" });
    }
    catch (error) {
        next(error);
    }
}
async function refreshToken(req, res, next) {
    try {
        const { refreshToken: token } = req.body;
        if (!token) {
            (0, apiResponse_1.sendError)(res, "Refresh token required", 400);
            return;
        }
        const decoded = (0, jwt_1.verifyRefreshToken)(token);
        const user = await User_1.default.findById(decoded.userId);
        if (!user || !user.refreshTokens.some((rt) => rt.token === token)) {
            (0, apiResponse_1.sendError)(res, "Invalid refresh token", 401);
            return;
        }
        const member = await TeamMember_1.default.findOne({ userId: user._id });
        const accessToken = (0, jwt_1.signAccessToken)({
            userId: user._id.toString(),
            workspaceId: member?.workspaceId.toString() || "",
            role: member?.role || "owner",
        });
        (0, apiResponse_1.sendSuccess)(res, { accessToken });
    }
    catch (error) {
        (0, apiResponse_1.sendError)(res, "Invalid refresh token", 401);
    }
}
async function forgotPassword(req, res, next) {
    try {
        const { email } = req.body;
        const user = await User_1.default.findOne({ email });
        if (user) {
            const token = crypto_1.default.randomBytes(32).toString("hex");
            user.resetPasswordToken = token;
            user.resetPasswordExpires = new Date(Date.now() + constants_1.TOKEN_EXPIRY.resetPassword);
            await user.save();
            try {
                await (0, email_service_1.sendPasswordResetEmail)(email, token);
            }
            catch {
                // Non-blocking
            }
        }
        (0, apiResponse_1.sendSuccess)(res, { message: "If the email exists, a reset link has been sent" });
    }
    catch (error) {
        next(error);
    }
}
async function resetPassword(req, res, next) {
    try {
        const { token, password } = req.body;
        const user = await User_1.default.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: new Date() },
        });
        if (!user) {
            (0, apiResponse_1.sendError)(res, "Invalid or expired reset token", 400);
            return;
        }
        user.password = await bcryptjs_1.default.hash(password, constants_1.BCRYPT_ROUNDS);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();
        (0, apiResponse_1.sendSuccess)(res, { message: "Password reset successfully" });
    }
    catch (error) {
        next(error);
    }
}
async function verifyEmail(req, res, next) {
    try {
        const { token } = req.params;
        const user = await User_1.default.findOne({
            emailVerifyToken: token,
            emailVerifyExpires: { $gt: new Date() },
        });
        if (!user) {
            (0, apiResponse_1.sendError)(res, "Invalid or expired verification token", 400);
            return;
        }
        user.isEmailVerified = true;
        user.emailVerifyToken = undefined;
        user.emailVerifyExpires = undefined;
        await user.save();
        (0, apiResponse_1.sendSuccess)(res, { message: "Email verified successfully" });
    }
    catch (error) {
        next(error);
    }
}
async function getMe(req, res, next) {
    try {
        const user = await User_1.default.findById(req.user?.userId).select("-refreshTokens");
        if (!user) {
            (0, apiResponse_1.sendError)(res, "User not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, user);
    }
    catch (error) {
        next(error);
    }
}
async function updateMe(req, res, next) {
    try {
        const updates = {};
        const { name, avatar } = req.validatedBody;
        if (name)
            updates.name = name;
        if (avatar !== undefined)
            updates.avatar = avatar;
        const user = await User_1.default.findByIdAndUpdate(req.user?.userId, updates, { new: true }).select("-refreshTokens");
        if (!user) {
            (0, apiResponse_1.sendError)(res, "User not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, user);
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=auth.controller.js.map