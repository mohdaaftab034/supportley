import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import Workspace from "../models/Workspace";
import TeamMember from "../models/TeamMember";
import { sendError } from "../utils/apiResponse";
import mongoose from "mongoose";

export async function resolveWorkspace(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const identifier = (req.params.slug || req.params.wId) as string;

  if (!identifier) {
    sendError(res, "Workspace identifier is required", 400);
    return;
  }

  try {
    let workspace;
    if (mongoose.Types.ObjectId.isValid(identifier)) {
      workspace = await Workspace.findById(identifier);
    }
    if (!workspace) {
      workspace = await Workspace.findOne({ slug: identifier });
    }
    if (!workspace) {
      sendError(res, "Workspace not found", 404);
      return;
    }

    req.workspace = workspace;
    next();
  } catch (error) {
    sendError(res, "Error resolving workspace", 500);
  }
}

export async function checkWorkspaceAccess(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const workspace = req.workspace || req.params.wId;
  const userId = req.user?.userId;

  if (!userId) {
    sendError(res, "Authentication required", 401);
    return;
  }

  const workspaceId = workspace?._id || workspace;

  try {
    const member = await TeamMember.findOne({
      workspaceId,
      userId,
    });

    if (!member) {
      sendError(res, "Access denied to this workspace", 403);
      return;
    }

    req.memberRole = member.role;
    next();
  } catch (error) {
    sendError(res, "Error checking workspace access", 500);
  }
}

export async function workspaceGuard(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await resolveWorkspace(req, res, async (err) => {
      if (err) return next(err);
      await checkWorkspaceAccess(req, res, next);
    });
  } catch (error) {
    sendError(res, "Error checking workspace access", 500);
  }
}
