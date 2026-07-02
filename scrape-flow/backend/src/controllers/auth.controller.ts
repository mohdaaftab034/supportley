import bcrypt from "bcryptjs";
import crypto from "crypto";
import { Response, NextFunction } from "express";
import User from "../models/User";
import Workspace from "../models/Workspace";
import Chatbot from "../models/Chatbot";
import TeamMember from "../models/TeamMember";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt";
import { sendSuccess, sendError } from "../utils/apiResponse";
import { generateUniqueSlug } from "../utils/slugify";
import { sendVerificationEmail, sendPasswordResetEmail } from "../services/email.service";
import { BCRYPT_ROUNDS, TOKEN_EXPIRY } from "../config/constants";
import { AuthRequest } from "../types";

export async function register(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, email, password } = req.validatedBody;

    const existing = await User.findOne({ email });
    if (existing) {
      sendError(res, "Email already registered", 409);
      return;
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const emailVerifyToken = crypto.randomBytes(32).toString("hex");

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      emailVerifyToken,
      emailVerifyExpires: new Date(Date.now() + TOKEN_EXPIRY.emailVerify),
      groqTrialStarted: new Date(),
    });

    const workspace = await Workspace.create({
      name: `${name}'s Workspace`,
      slug: generateUniqueSlug(name),
      owner: user._id,
    });

    await TeamMember.create({
      workspaceId: workspace._id,
      userId: user._id,
      role: "owner",
      joinedAt: new Date(),
    });

    const chatbot = await Chatbot.create({
      workspaceId: workspace._id,
      name: `${workspace.name} Bot`,
      embedCode: crypto.randomBytes(16).toString("hex"),
      allowedDomains: [],
    });

    try {
      await sendVerificationEmail(email, emailVerifyToken);
    } catch {
      // Non-blocking
    }

    const accessToken = signAccessToken({ userId: user._id.toString(), workspaceId: workspace._id.toString(), role: "owner" });
    const refreshToken = signRefreshToken({ userId: user._id.toString() });

    user.refreshTokens.push({ token: refreshToken, createdAt: new Date(), deviceInfo: req.headers["user-agent"] || "" });
    await user.save();

    sendSuccess(res, {
      accessToken,
      refreshToken,
      user: { id: user._id, name: user.name, email: user.email },
      workspace: { id: workspace._id, name: workspace.name, slug: workspace.slug },
      chatbot: { id: chatbot._id, name: chatbot.name },
    }, 201);
  } catch (error) {
    next(error);
  }
}

export async function login(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.validatedBody;

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      sendError(res, "Invalid email or password", 401);
      return;
    }

    const workspace = await Workspace.findOne({ owner: user._id });
    const member = await TeamMember.findOne({ userId: user._id });

    const accessToken = signAccessToken({
      userId: user._id.toString(),
      workspaceId: workspace?._id.toString() || member?.workspaceId.toString(),
      role: member?.role || "owner",
    });
    const refreshToken = signRefreshToken({ userId: user._id.toString() });

    user.refreshTokens.push({ token: refreshToken, createdAt: new Date(), deviceInfo: req.headers["user-agent"] || "" });
    if (user.refreshTokens.length > 10) {
      user.refreshTokens = user.refreshTokens.slice(-10);
    }
    await user.save();

    sendSuccess(res, { accessToken, refreshToken, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    next(error);
  }
}

export async function logout(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await User.updateOne(
        { _id: req.user?.userId },
        { $pull: { "refreshTokens": { token: refreshToken } } }
      );
    }
    sendSuccess(res, { message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
}

export async function refreshToken(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken: token } = req.body;
    if (!token) {
      sendError(res, "Refresh token required", 400);
      return;
    }

    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.userId);

    if (!user || !user.refreshTokens.some((rt) => rt.token === token)) {
      sendError(res, "Invalid refresh token", 401);
      return;
    }

    const member = await TeamMember.findOne({ userId: user._id });
    const accessToken = signAccessToken({
      userId: user._id.toString(),
      workspaceId: member?.workspaceId.toString() || "",
      role: member?.role || "owner",
    });

    sendSuccess(res, { accessToken });
  } catch (error) {
    sendError(res, "Invalid refresh token", 401);
  }
}

export async function forgotPassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (user) {
      const token = crypto.randomBytes(32).toString("hex");
      user.resetPasswordToken = token;
      user.resetPasswordExpires = new Date(Date.now() + TOKEN_EXPIRY.resetPassword);
      await user.save();

      try {
        await sendPasswordResetEmail(email, token);
      } catch {
        // Non-blocking
      }
    }

    sendSuccess(res, { message: "If the email exists, a reset link has been sent" });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { token, password } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      sendError(res, "Invalid or expired reset token", 400);
      return;
    }

    user.password = await bcrypt.hash(password, BCRYPT_ROUNDS);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    sendSuccess(res, { message: "Password reset successfully" });
  } catch (error) {
    next(error);
  }
}

export async function verifyEmail(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { token } = req.params;

    const user = await User.findOne({
      emailVerifyToken: token,
      emailVerifyExpires: { $gt: new Date() },
    });

    if (!user) {
      sendError(res, "Invalid or expired verification token", 400);
      return;
    }

    user.isEmailVerified = true;
    user.emailVerifyToken = undefined;
    user.emailVerifyExpires = undefined;
    await user.save();

    sendSuccess(res, { message: "Email verified successfully" });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user?.userId).select("-refreshTokens");
    if (!user) {
      sendError(res, "User not found", 404);
      return;
    }
    sendSuccess(res, user);
  } catch (error) {
    next(error);
  }
}

export async function updateMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const updates: any = {};
    const { name, avatar } = req.validatedBody;
    if (name) updates.name = name;
    if (avatar !== undefined) updates.avatar = avatar;

    const user = await User.findByIdAndUpdate(req.user?.userId, updates, { new: true }).select("-refreshTokens");
    if (!user) {
      sendError(res, "User not found", 404);
      return;
    }
    sendSuccess(res, user);
  } catch (error) {
    next(error);
  }
}
