import { Response, NextFunction } from "express";
import TeamMember from "../models/TeamMember";
import Invitation from "../models/Invitation";
import TeamActivity from "../models/TeamActivity";
import User from "../models/User";
import Workspace from "../models/Workspace";
import Conversation from "../models/Conversation";
import { sendSuccess, sendError } from "../utils/apiResponse";
import { sendInvitationEmail } from "../services/email.service";
import { emitToWorkspace, emitToUser } from "../socket/socket";
import { AuthRequest } from "../types";
import { PLAN_LIMITS } from "../config/constants";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function logTeamActivity(
  workspaceId: string,
  actorUserId: string,
  action: string,
  metadata: Record<string, any>,
) {
  const actor = await User.findById(actorUserId).select("name avatar").lean();
  await TeamActivity.create({
    workspaceId,
    actor: { userId: actorUserId, name: actor?.name, avatar: actor?.avatar },
    action,
    metadata,
  });
}

export async function getMembers(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { workspaceId } = req.workspace!;

    const members = await TeamMember.find({
      workspaceId,
      isActive: true,
    })
      .populate("userId", "name email avatar createdAt")
      .populate("invitedBy", "name")
      .sort({ joinedAt: 1 })
      .lean();

    const pendingCount = await Invitation.countDocuments({
      workspaceId,
      status: "pending",
    });

    sendSuccess(res, { members, pendingCount });
  } catch (error) {
    next(error);
  }
}

export async function getMember(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace!._id;
    const { memberId } = req.params;

    const member = await TeamMember.findOne({
      _id: memberId,
      workspaceId,
      isActive: true,
    })
      .populate("userId", "name email avatar createdAt")
      .lean();

    if (!member) {
      sendError(res, "Member not found", 404);
      return;
    }

    sendSuccess(res, member);
  } catch (error) {
    next(error);
  }
}

export async function updateRole(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace!._id;
    const requesterId = req.user!.userId;
    const { memberId } = req.params;
    const { role } = req.body;

    const validRoles = ["admin", "manager", "agent", "viewer"];
    if (!validRoles.includes(role)) {
      sendError(res, "Invalid role", 400);
      return;
    }

    const target = await TeamMember.findOne({
      _id: memberId,
      workspaceId,
      isActive: true,
    }).populate("userId", "name");

    if (!target) {
      sendError(res, "Member not found", 404);
      return;
    }

    if (target.role === "owner") {
      sendError(res, "Cannot change the workspace owner's role", 403);
      return;
    }

    if (target.userId._id.toString() === requesterId) {
      sendError(res, "You cannot change your own role", 403);
      return;
    }

    const oldRole = target.role;
    await TeamMember.findByIdAndUpdate(memberId, { role });

    await logTeamActivity(workspaceId, requesterId, "role_changed", {
      targetUserId: target.userId._id,
      targetName: (target.userId as any).name,
      oldRole,
      newRole: role,
    });

    emitToUser(target.userId._id.toString(), "team:role_changed", {
      workspaceId,
      newRole: role,
    });

    emitToWorkspace(workspaceId.toString(), "team:member_updated", {
      memberId,
      changes: { role },
    });

    sendSuccess(res, { memberId, role }, 200, undefined);
  } catch (error) {
    next(error);
  }
}

export async function removeMember(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace!._id;
    const requesterId = req.user!.userId;
    const { memberId } = req.params;

    const target = await TeamMember.findOne({
      _id: memberId,
      workspaceId,
      isActive: true,
    }).populate("userId", "name email");

    if (!target) {
      sendError(res, "Member not found", 404);
      return;
    }

    if (target.role === "owner") {
      sendError(res, "Cannot remove the workspace owner", 403);
      return;
    }

    if (target.userId._id.toString() === requesterId) {
      sendError(res, "You cannot remove yourself. Transfer ownership first.", 403);
      return;
    }

    await TeamMember.findByIdAndUpdate(memberId, {
      isActive: false,
    });

    const unassignedCount = await Conversation.countDocuments({
      workspaceId,
      assignedTo: target.userId._id,
      status: "open",
    });

    await Conversation.updateMany(
      {
        workspaceId,
        assignedTo: target.userId._id,
        status: { $in: ["open", "pending"] },
      },
      { $unset: { assignedTo: 1 } },
    );

    await logTeamActivity(workspaceId, requesterId, "member_removed", {
      targetName: (target.userId as any).name,
      targetEmail: (target.userId as any).email,
      unassignedConversations: unassignedCount,
    });

    emitToUser(target.userId._id.toString(), "team:removed", { workspaceId });
    emitToWorkspace(workspaceId.toString(), "team:member_removed", { memberId });

    sendSuccess(res, { message: `Member removed. ${unassignedCount} conversations unassigned.` });
  } catch (error) {
    next(error);
  }
}

export async function updateMyStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace!._id;
    const userId = req.user!.userId;
    const { status } = req.body;

    if (!["online", "away", "offline"].includes(status)) {
      sendError(res, "Invalid status", 400);
      return;
    }

    await TeamMember.findOneAndUpdate(
      { workspaceId, userId },
      { status, lastSeenAt: new Date() },
    );

    emitToWorkspace(workspaceId.toString(), "team:presence_update", { userId, status });

    sendSuccess(res, { status });
  } catch (error) {
    next(error);
  }
}

export async function sendInvitation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace!._id;
    const inviterId = req.user!.userId;
    const { emails, role = "agent", personalMessage = "" } = req.body;

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      sendError(res, "At least one email required", 400);
      return;
    }

    if (emails.length > 10) {
      sendError(res, "Max 10 invites at once", 400);
      return;
    }

    const workspace = await Workspace.findById(workspaceId).lean();
    const inviter = await User.findById(inviterId).select("name email").lean();

    if (!workspace || !inviter) {
      sendError(res, "Workspace or user not found", 404);
      return;
    }

    const plan = workspace.plan as keyof typeof PLAN_LIMITS;
    const currentCount = await TeamMember.countDocuments({ workspaceId, isActive: true });
    const planLimit = PLAN_LIMITS[plan]?.teamMembers ?? Infinity;

    if (currentCount + emails.length > planLimit) {
      sendError(res, `Your plan allows max ${planLimit} members. Upgrade to add more.`, 403);
      return;
    }

    const results = [];

    for (const rawEmail of emails) {
      const email = rawEmail.trim().toLowerCase();

      if (!isValidEmail(email)) {
        results.push({ email, status: "invalid_email" });
        continue;
      }

      const existingUser = await User.findOne({ email }).lean();
      if (existingUser) {
        const isMember = await TeamMember.exists({
          workspaceId,
          userId: existingUser._id,
          isActive: true,
        });
        if (isMember) {
          results.push({ email, status: "already_member" });
          continue;
        }
      }

      const existingInvite = await Invitation.findOne({
        workspaceId,
        email,
        status: "pending",
      });

      if (existingInvite) {
        await sendInvitationEmail(existingInvite, workspace, inviter);
        results.push({ email, status: "resent" });
        continue;
      }

      const invitation = await Invitation.create({
        workspaceId,
        invitedBy: inviterId,
        email,
        role,
        personalMessage,
      });

      await sendInvitationEmail(invitation, workspace, inviter);

      results.push({ email, status: "sent", invitationId: invitation._id });
    }

    const sentEmails = results.filter((r) => r.status === "sent").map((r) => r.email);
    if (sentEmails.length > 0) {
      await logTeamActivity(workspaceId.toString(), inviterId, "invitation_sent", {
        emails: sentEmails,
        role,
      });
    }

    sendSuccess(res, { results }, 200, undefined);
  } catch (error) {
    next(error);
  }
}

export async function getInvitations(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace!._id;

    const invitations = await Invitation.find({
      workspaceId,
      status: "pending",
    })
      .populate("invitedBy", "name avatar")
      .sort({ createdAt: -1 })
      .lean();

    sendSuccess(res, { invitations });
  } catch (error) {
    next(error);
  }
}

export async function resendInvitation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace!._id;
    const userId = req.user!.userId;
    const { inviteId } = req.params;

    const invitation = await Invitation.findOne({
      _id: inviteId,
      workspaceId,
      status: "pending",
    });

    if (!invitation) {
      sendError(res, "Invitation not found", 404);
      return;
    }

    const workspace = await Workspace.findById(workspaceId).lean();
    const inviter = await User.findById(userId).select("name email").lean();

    if (!workspace || !inviter) {
      sendError(res, "Workspace or user not found", 404);
      return;
    }

    await sendInvitationEmail(invitation, workspace, inviter);

    await Invitation.findByIdAndUpdate(inviteId, {
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    sendSuccess(res, { message: "Invitation resent" });
  } catch (error) {
    next(error);
  }
}

export async function revokeInvitation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace!._id;
    const { inviteId } = req.params;

    const invitation = await Invitation.findOneAndUpdate(
      { _id: inviteId, workspaceId, status: "pending" },
      { status: "revoked" },
    );

    if (!invitation) {
      sendError(res, "Invitation not found", 404);
      return;
    }

    sendSuccess(res, { message: "Invitation revoked" });
  } catch (error) {
    next(error);
  }
}

export async function acceptInvitation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { token } = req.params;
    const { userId } = req.body;

    const invitation = await Invitation.findOne({
      token,
      status: "pending",
    });

    if (!invitation) {
      sendError(res, "Invitation not found or expired", 404);
      return;
    }

    if (new Date() > invitation.expiresAt) {
      await invitation.updateOne({ status: "expired" });
      sendError(res, "Invitation has expired. Ask your admin to resend.", 410);
      return;
    }

    const existingMember = await TeamMember.findOne({
      workspaceId: invitation.workspaceId,
      userId,
    });

    if (existingMember) {
      await TeamMember.findOneAndUpdate(
        { workspaceId: invitation.workspaceId, userId },
        { isActive: true, role: invitation.role },
      );
    } else {
      await TeamMember.create({
        workspaceId: invitation.workspaceId,
        userId,
        role: invitation.role,
        invitedBy: invitation.invitedBy,
      });
    }

    await invitation.updateOne({
      status: "accepted",
      acceptedAt: new Date(),
    });

    const user = await User.findById(userId).select("name avatar").lean();
    emitToWorkspace(invitation.workspaceId.toString(), "team:member_joined", {
      user,
      role: invitation.role,
    });

    sendSuccess(res, { workspaceId: invitation.workspaceId }, 200, undefined);
  } catch (error) {
    next(error);
  }
}

export async function getActivityLog(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace!._id;
    const { page = "1", limit = "30", userId: filterUser } = req.query;

    const filter: any = { workspaceId };
    if (filterUser) filter["actor.userId"] = filterUser;

    const activities = await TeamActivity.find(filter)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .lean();

    sendSuccess(res, { activities });
  } catch (error) {
    next(error);
  }
}

export async function getMemberStats(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace!._id;
    const { memberId } = req.params;

    const member = await TeamMember.findOne({
      _id: memberId,
      workspaceId,
    }).populate("userId", "name").lean();

    if (!member) {
      sendError(res, "Not found", 404);
      return;
    }

    const [resolved, assigned, openCount] = await Promise.all([
      Conversation.countDocuments({
        workspaceId,
        assignedTo: member.userId._id,
        status: "resolved",
      }),
      Conversation.countDocuments({
        workspaceId,
        assignedTo: member.userId._id,
      }),
      Conversation.countDocuments({
        workspaceId,
        assignedTo: member.userId._id,
        status: "open",
      }),
    ]);

    sendSuccess(res, {
      ...(member.stats || {}),
      resolved,
      assigned,
      openCount,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMemberConversations(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace!._id;
    const { memberId } = req.params;
    const { status, page = "1", limit = "20" } = req.query;

    const member = await TeamMember.findOne({
      _id: memberId,
      workspaceId,
    }).lean();

    if (!member) {
      sendError(res, "Not found", 404);
      return;
    }

    const filter: any = {
      workspaceId,
      assignedTo: member.userId,
    };
    if (status) filter.status = status;

    const conversations = await Conversation.find(filter)
      .sort({ lastMessageAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .populate("contactId", "name email")
      .lean();

    sendSuccess(res, { conversations });
  } catch (error) {
    next(error);
  }
}
