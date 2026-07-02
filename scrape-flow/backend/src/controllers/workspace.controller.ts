import { Response, NextFunction } from "express";
import Workspace from "../models/Workspace";
import TeamMember from "../models/TeamMember";
import { sendSuccess, sendError } from "../utils/apiResponse";
import { generateUniqueSlug } from "../utils/slugify";
import { AuthRequest } from "../types";

export async function getWorkspaces(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const memberships = await TeamMember.find({ userId: req.user?.userId }).populate("workspaceId");
    const workspaces = memberships.map((m) => ({
      ...(m as any).workspaceId.toObject(),
      role: m.role,
    }));
    sendSuccess(res, workspaces);
  } catch (error) {
    next(error);
  }
}

export async function createWorkspace(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name } = req.validatedBody;

    const workspace = await Workspace.create({
      name,
      slug: generateUniqueSlug(name),
      owner: req.user?.userId,
    });

    await TeamMember.create({
      workspaceId: workspace._id,
      userId: req.user?.userId,
      role: "owner",
      joinedAt: new Date(),
    });

    sendSuccess(res, workspace, 201);
  } catch (error) {
    next(error);
  }
}

export async function getWorkspace(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspace = req.workspace;
    if (!workspace) {
      sendError(res, "Workspace not found", 404);
      return;
    }
    sendSuccess(res, workspace);
  } catch (error) {
    next(error);
  }
}

export async function updateWorkspace(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspace = await Workspace.findOneAndUpdate(
      { slug: req.params.slug },
      req.validatedBody,
      { new: true }
    );
    if (!workspace) {
      sendError(res, "Workspace not found", 404);
      return;
    }
    sendSuccess(res, workspace);
  } catch (error) {
    next(error);
  }
}

export async function deleteWorkspace(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspace = await Workspace.findOneAndDelete({ slug: req.params.slug, owner: req.user?.userId });
    if (!workspace) {
      sendError(res, "Workspace not found or not authorized", 404);
      return;
    }
    sendSuccess(res, { message: "Workspace deleted" });
  } catch (error) {
    next(error);
  }
}

export async function getUsage(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspace = req.workspace;
    if (!workspace) {
      sendError(res, "Workspace not found", 404);
      return;
    }
    sendSuccess(res, workspace.usage);
  } catch (error) {
    next(error);
  }
}
