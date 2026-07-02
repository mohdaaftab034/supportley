import { Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../models/User";
import { sendEmail } from "../services/email.service";
import { sendSuccess, sendError } from "../utils/apiResponse";
import { AuthRequest } from "../types";

export async function getProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user?.userId)
      .select("name email avatar bio isEmailVerified createdAt")
      .lean();

    if (!user) {
      sendError(res, "User not found", 404);
      return;
    }

    sendSuccess(res, {
      fullName: user.name,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio || "",
      emailVerified: user.isEmailVerified,
      memberSince: user.createdAt,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { fullName, bio } = req.body;
    const update: Record<string, any> = {};

    if (fullName !== undefined) {
      if (fullName.trim().length < 2) {
        sendError(res, "Name must be at least 2 characters", 400);
        return;
      }
      update.name = fullName.trim();
    }

    if (bio !== undefined) {
      if (bio.length > 300) {
        sendError(res, "Bio max 300 characters", 400);
        return;
      }
      update.bio = bio.trim();
    }

    const user = await User.findByIdAndUpdate(req.user?.userId, update, { new: true })
      .select("name email avatar bio isEmailVerified createdAt");

    sendSuccess(res, {
      fullName: user!.name,
      bio: user!.bio,
      message: "Profile updated successfully",
    });
  } catch (error) {
    next(error);
  }
}

export async function uploadAvatar(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) {
      sendError(res, "No file uploaded", 400);
      return;
    }

    const avatarUrl = (req.file as any).path;
    const user = await User.findByIdAndUpdate(
      req.user?.userId,
      { avatar: avatarUrl },
      { new: true }
    ).select("avatar");

    sendSuccess(res, { avatar: user!.avatar, message: "Avatar updated" });
  } catch (error) {
    next(error);
  }
}

export async function removeAvatar(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await User.findByIdAndUpdate(req.user?.userId, { avatar: null });
    sendSuccess(res, { message: "Avatar removed" });
  } catch (error) {
    next(error);
  }
}

export async function resendVerification(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user?.userId);

    if (!user) {
      sendError(res, "User not found", 404);
      return;
    }

    if (user.isEmailVerified) {
      sendError(res, "Email already verified", 400);
      return;
    }

    const token = crypto.randomBytes(32).toString("hex");
    user.emailVerifyToken = token;
    user.emailVerifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    await sendEmail(
      user.email,
      "Verify your SupportLey email",
      `
        <p>Click below to verify your email address:</p>
        <a href="${process.env.FRONTEND_URL}/verify-email/${token}"
           style="display:inline-block;padding:12px 24px;background:#6366f1;
                  color:white;text-decoration:none;border-radius:8px;">
          Verify Email
        </a>
      `
    );

    sendSuccess(res, { message: "Verification email sent" });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      sendError(res, "Both passwords required", 400);
      return;
    }

    if (newPassword.length < 8) {
      sendError(res, "New password must be at least 8 characters", 400);
      return;
    }

    const user = await User.findById(req.user?.userId).select("+password");
    if (!user) {
      sendError(res, "User not found", 404);
      return;
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      sendError(res, "Current password is incorrect", 401);
      return;
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.refreshTokens = [];
    await user.save();

    sendSuccess(res, { message: "Password changed. Please log in again on other devices." });
  } catch (error) {
    next(error);
  }
}
