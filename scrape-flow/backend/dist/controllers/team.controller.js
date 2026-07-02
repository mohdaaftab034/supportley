"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMembers = getMembers;
exports.getMember = getMember;
exports.updateRole = updateRole;
exports.removeMember = removeMember;
exports.updateMyStatus = updateMyStatus;
exports.sendInvitation = sendInvitation;
exports.getInvitations = getInvitations;
exports.resendInvitation = resendInvitation;
exports.revokeInvitation = revokeInvitation;
exports.acceptInvitation = acceptInvitation;
exports.getActivityLog = getActivityLog;
exports.getMemberStats = getMemberStats;
exports.getMemberConversations = getMemberConversations;
const TeamMember_1 = __importDefault(require("../models/TeamMember"));
const Invitation_1 = __importDefault(require("../models/Invitation"));
const TeamActivity_1 = __importDefault(require("../models/TeamActivity"));
const User_1 = __importDefault(require("../models/User"));
const Workspace_1 = __importDefault(require("../models/Workspace"));
const Conversation_1 = __importDefault(require("../models/Conversation"));
const apiResponse_1 = require("../utils/apiResponse");
const email_service_1 = require("../services/email.service");
const socket_1 = require("../socket/socket");
const constants_1 = require("../config/constants");
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
async function logTeamActivity(workspaceId, actorUserId, action, metadata) {
    const actor = await User_1.default.findById(actorUserId).select("name avatar").lean();
    await TeamActivity_1.default.create({
        workspaceId,
        actor: { userId: actorUserId, name: actor?.name, avatar: actor?.avatar },
        action,
        metadata,
    });
}
async function getMembers(req, res, next) {
    try {
        const { workspaceId } = req.workspace;
        const members = await TeamMember_1.default.find({
            workspaceId,
            isActive: true,
        })
            .populate("userId", "name email avatar createdAt")
            .populate("invitedBy", "name")
            .sort({ joinedAt: 1 })
            .lean();
        const pendingCount = await Invitation_1.default.countDocuments({
            workspaceId,
            status: "pending",
        });
        (0, apiResponse_1.sendSuccess)(res, { members, pendingCount });
    }
    catch (error) {
        next(error);
    }
}
async function getMember(req, res, next) {
    try {
        const workspaceId = req.workspace._id;
        const { memberId } = req.params;
        const member = await TeamMember_1.default.findOne({
            _id: memberId,
            workspaceId,
            isActive: true,
        })
            .populate("userId", "name email avatar createdAt")
            .lean();
        if (!member) {
            (0, apiResponse_1.sendError)(res, "Member not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, member);
    }
    catch (error) {
        next(error);
    }
}
async function updateRole(req, res, next) {
    try {
        const workspaceId = req.workspace._id;
        const requesterId = req.user.userId;
        const { memberId } = req.params;
        const { role } = req.body;
        const validRoles = ["admin", "manager", "agent", "viewer"];
        if (!validRoles.includes(role)) {
            (0, apiResponse_1.sendError)(res, "Invalid role", 400);
            return;
        }
        const target = await TeamMember_1.default.findOne({
            _id: memberId,
            workspaceId,
            isActive: true,
        }).populate("userId", "name");
        if (!target) {
            (0, apiResponse_1.sendError)(res, "Member not found", 404);
            return;
        }
        if (target.role === "owner") {
            (0, apiResponse_1.sendError)(res, "Cannot change the workspace owner's role", 403);
            return;
        }
        if (target.userId._id.toString() === requesterId) {
            (0, apiResponse_1.sendError)(res, "You cannot change your own role", 403);
            return;
        }
        const oldRole = target.role;
        await TeamMember_1.default.findByIdAndUpdate(memberId, { role });
        await logTeamActivity(workspaceId, requesterId, "role_changed", {
            targetUserId: target.userId._id,
            targetName: target.userId.name,
            oldRole,
            newRole: role,
        });
        (0, socket_1.emitToUser)(target.userId._id.toString(), "team:role_changed", {
            workspaceId,
            newRole: role,
        });
        (0, socket_1.emitToWorkspace)(workspaceId.toString(), "team:member_updated", {
            memberId,
            changes: { role },
        });
        (0, apiResponse_1.sendSuccess)(res, { memberId, role }, 200, undefined);
    }
    catch (error) {
        next(error);
    }
}
async function removeMember(req, res, next) {
    try {
        const workspaceId = req.workspace._id;
        const requesterId = req.user.userId;
        const { memberId } = req.params;
        const target = await TeamMember_1.default.findOne({
            _id: memberId,
            workspaceId,
            isActive: true,
        }).populate("userId", "name email");
        if (!target) {
            (0, apiResponse_1.sendError)(res, "Member not found", 404);
            return;
        }
        if (target.role === "owner") {
            (0, apiResponse_1.sendError)(res, "Cannot remove the workspace owner", 403);
            return;
        }
        if (target.userId._id.toString() === requesterId) {
            (0, apiResponse_1.sendError)(res, "You cannot remove yourself. Transfer ownership first.", 403);
            return;
        }
        await TeamMember_1.default.findByIdAndUpdate(memberId, {
            isActive: false,
        });
        const unassignedCount = await Conversation_1.default.countDocuments({
            workspaceId,
            assignedTo: target.userId._id,
            status: "open",
        });
        await Conversation_1.default.updateMany({
            workspaceId,
            assignedTo: target.userId._id,
            status: { $in: ["open", "pending"] },
        }, { $unset: { assignedTo: 1 } });
        await logTeamActivity(workspaceId, requesterId, "member_removed", {
            targetName: target.userId.name,
            targetEmail: target.userId.email,
            unassignedConversations: unassignedCount,
        });
        (0, socket_1.emitToUser)(target.userId._id.toString(), "team:removed", { workspaceId });
        (0, socket_1.emitToWorkspace)(workspaceId.toString(), "team:member_removed", { memberId });
        (0, apiResponse_1.sendSuccess)(res, { message: `Member removed. ${unassignedCount} conversations unassigned.` });
    }
    catch (error) {
        next(error);
    }
}
async function updateMyStatus(req, res, next) {
    try {
        const workspaceId = req.workspace._id;
        const userId = req.user.userId;
        const { status } = req.body;
        if (!["online", "away", "offline"].includes(status)) {
            (0, apiResponse_1.sendError)(res, "Invalid status", 400);
            return;
        }
        await TeamMember_1.default.findOneAndUpdate({ workspaceId, userId }, { status, lastSeenAt: new Date() });
        (0, socket_1.emitToWorkspace)(workspaceId.toString(), "team:presence_update", { userId, status });
        (0, apiResponse_1.sendSuccess)(res, { status });
    }
    catch (error) {
        next(error);
    }
}
async function sendInvitation(req, res, next) {
    try {
        const workspaceId = req.workspace._id;
        const inviterId = req.user.userId;
        const { emails, role = "agent", personalMessage = "" } = req.body;
        if (!emails || !Array.isArray(emails) || emails.length === 0) {
            (0, apiResponse_1.sendError)(res, "At least one email required", 400);
            return;
        }
        if (emails.length > 10) {
            (0, apiResponse_1.sendError)(res, "Max 10 invites at once", 400);
            return;
        }
        const workspace = await Workspace_1.default.findById(workspaceId).lean();
        const inviter = await User_1.default.findById(inviterId).select("name email").lean();
        if (!workspace || !inviter) {
            (0, apiResponse_1.sendError)(res, "Workspace or user not found", 404);
            return;
        }
        const plan = workspace.plan;
        const currentCount = await TeamMember_1.default.countDocuments({ workspaceId, isActive: true });
        const planLimit = constants_1.PLAN_LIMITS[plan]?.teamMembers ?? Infinity;
        if (currentCount + emails.length > planLimit) {
            (0, apiResponse_1.sendError)(res, `Your plan allows max ${planLimit} members. Upgrade to add more.`, 403);
            return;
        }
        const results = [];
        for (const rawEmail of emails) {
            const email = rawEmail.trim().toLowerCase();
            if (!isValidEmail(email)) {
                results.push({ email, status: "invalid_email" });
                continue;
            }
            const existingUser = await User_1.default.findOne({ email }).lean();
            if (existingUser) {
                const isMember = await TeamMember_1.default.exists({
                    workspaceId,
                    userId: existingUser._id,
                    isActive: true,
                });
                if (isMember) {
                    results.push({ email, status: "already_member" });
                    continue;
                }
            }
            const existingInvite = await Invitation_1.default.findOne({
                workspaceId,
                email,
                status: "pending",
            });
            if (existingInvite) {
                await (0, email_service_1.sendInvitationEmail)(existingInvite, workspace, inviter);
                results.push({ email, status: "resent" });
                continue;
            }
            const invitation = await Invitation_1.default.create({
                workspaceId,
                invitedBy: inviterId,
                email,
                role,
                personalMessage,
            });
            await (0, email_service_1.sendInvitationEmail)(invitation, workspace, inviter);
            results.push({ email, status: "sent", invitationId: invitation._id });
        }
        const sentEmails = results.filter((r) => r.status === "sent").map((r) => r.email);
        if (sentEmails.length > 0) {
            await logTeamActivity(workspaceId.toString(), inviterId, "invitation_sent", {
                emails: sentEmails,
                role,
            });
        }
        (0, apiResponse_1.sendSuccess)(res, { results }, 200, undefined);
    }
    catch (error) {
        next(error);
    }
}
async function getInvitations(req, res, next) {
    try {
        const workspaceId = req.workspace._id;
        const invitations = await Invitation_1.default.find({
            workspaceId,
            status: "pending",
        })
            .populate("invitedBy", "name avatar")
            .sort({ createdAt: -1 })
            .lean();
        (0, apiResponse_1.sendSuccess)(res, { invitations });
    }
    catch (error) {
        next(error);
    }
}
async function resendInvitation(req, res, next) {
    try {
        const workspaceId = req.workspace._id;
        const userId = req.user.userId;
        const { inviteId } = req.params;
        const invitation = await Invitation_1.default.findOne({
            _id: inviteId,
            workspaceId,
            status: "pending",
        });
        if (!invitation) {
            (0, apiResponse_1.sendError)(res, "Invitation not found", 404);
            return;
        }
        const workspace = await Workspace_1.default.findById(workspaceId).lean();
        const inviter = await User_1.default.findById(userId).select("name email").lean();
        if (!workspace || !inviter) {
            (0, apiResponse_1.sendError)(res, "Workspace or user not found", 404);
            return;
        }
        await (0, email_service_1.sendInvitationEmail)(invitation, workspace, inviter);
        await Invitation_1.default.findByIdAndUpdate(inviteId, {
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });
        (0, apiResponse_1.sendSuccess)(res, { message: "Invitation resent" });
    }
    catch (error) {
        next(error);
    }
}
async function revokeInvitation(req, res, next) {
    try {
        const workspaceId = req.workspace._id;
        const { inviteId } = req.params;
        const invitation = await Invitation_1.default.findOneAndUpdate({ _id: inviteId, workspaceId, status: "pending" }, { status: "revoked" });
        if (!invitation) {
            (0, apiResponse_1.sendError)(res, "Invitation not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, { message: "Invitation revoked" });
    }
    catch (error) {
        next(error);
    }
}
async function acceptInvitation(req, res, next) {
    try {
        const { token } = req.params;
        const { userId } = req.body;
        const invitation = await Invitation_1.default.findOne({
            token,
            status: "pending",
        });
        if (!invitation) {
            (0, apiResponse_1.sendError)(res, "Invitation not found or expired", 404);
            return;
        }
        if (new Date() > invitation.expiresAt) {
            await invitation.updateOne({ status: "expired" });
            (0, apiResponse_1.sendError)(res, "Invitation has expired. Ask your admin to resend.", 410);
            return;
        }
        const existingMember = await TeamMember_1.default.findOne({
            workspaceId: invitation.workspaceId,
            userId,
        });
        if (existingMember) {
            await TeamMember_1.default.findOneAndUpdate({ workspaceId: invitation.workspaceId, userId }, { isActive: true, role: invitation.role });
        }
        else {
            await TeamMember_1.default.create({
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
        const user = await User_1.default.findById(userId).select("name avatar").lean();
        (0, socket_1.emitToWorkspace)(invitation.workspaceId.toString(), "team:member_joined", {
            user,
            role: invitation.role,
        });
        (0, apiResponse_1.sendSuccess)(res, { workspaceId: invitation.workspaceId }, 200, undefined);
    }
    catch (error) {
        next(error);
    }
}
async function getActivityLog(req, res, next) {
    try {
        const workspaceId = req.workspace._id;
        const { page = "1", limit = "30", userId: filterUser } = req.query;
        const filter = { workspaceId };
        if (filterUser)
            filter["actor.userId"] = filterUser;
        const activities = await TeamActivity_1.default.find(filter)
            .sort({ createdAt: -1 })
            .skip((Number(page) - 1) * Number(limit))
            .limit(Number(limit))
            .lean();
        (0, apiResponse_1.sendSuccess)(res, { activities });
    }
    catch (error) {
        next(error);
    }
}
async function getMemberStats(req, res, next) {
    try {
        const workspaceId = req.workspace._id;
        const { memberId } = req.params;
        const member = await TeamMember_1.default.findOne({
            _id: memberId,
            workspaceId,
        }).populate("userId", "name").lean();
        if (!member) {
            (0, apiResponse_1.sendError)(res, "Not found", 404);
            return;
        }
        const [resolved, assigned, openCount] = await Promise.all([
            Conversation_1.default.countDocuments({
                workspaceId,
                assignedTo: member.userId._id,
                status: "resolved",
            }),
            Conversation_1.default.countDocuments({
                workspaceId,
                assignedTo: member.userId._id,
            }),
            Conversation_1.default.countDocuments({
                workspaceId,
                assignedTo: member.userId._id,
                status: "open",
            }),
        ]);
        (0, apiResponse_1.sendSuccess)(res, {
            ...(member.stats || {}),
            resolved,
            assigned,
            openCount,
        });
    }
    catch (error) {
        next(error);
    }
}
async function getMemberConversations(req, res, next) {
    try {
        const workspaceId = req.workspace._id;
        const { memberId } = req.params;
        const { status, page = "1", limit = "20" } = req.query;
        const member = await TeamMember_1.default.findOne({
            _id: memberId,
            workspaceId,
        }).lean();
        if (!member) {
            (0, apiResponse_1.sendError)(res, "Not found", 404);
            return;
        }
        const filter = {
            workspaceId,
            assignedTo: member.userId,
        };
        if (status)
            filter.status = status;
        const conversations = await Conversation_1.default.find(filter)
            .sort({ lastMessageAt: -1 })
            .skip((Number(page) - 1) * Number(limit))
            .limit(Number(limit))
            .populate("contactId", "name email")
            .lean();
        (0, apiResponse_1.sendSuccess)(res, { conversations });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=team.controller.js.map