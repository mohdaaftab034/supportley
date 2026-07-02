"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveWorkspace = resolveWorkspace;
exports.checkWorkspaceAccess = checkWorkspaceAccess;
exports.workspaceGuard = workspaceGuard;
const Workspace_1 = __importDefault(require("../models/Workspace"));
const TeamMember_1 = __importDefault(require("../models/TeamMember"));
const apiResponse_1 = require("../utils/apiResponse");
const mongoose_1 = __importDefault(require("mongoose"));
async function resolveWorkspace(req, res, next) {
    const identifier = (req.params.slug || req.params.wId);
    if (!identifier) {
        (0, apiResponse_1.sendError)(res, "Workspace identifier is required", 400);
        return;
    }
    try {
        let workspace;
        if (mongoose_1.default.Types.ObjectId.isValid(identifier)) {
            workspace = await Workspace_1.default.findById(identifier);
        }
        if (!workspace) {
            workspace = await Workspace_1.default.findOne({ slug: identifier });
        }
        if (!workspace) {
            (0, apiResponse_1.sendError)(res, "Workspace not found", 404);
            return;
        }
        req.workspace = workspace;
        next();
    }
    catch (error) {
        (0, apiResponse_1.sendError)(res, "Error resolving workspace", 500);
    }
}
async function checkWorkspaceAccess(req, res, next) {
    const workspace = req.workspace || req.params.wId;
    const userId = req.user?.userId;
    if (!userId) {
        (0, apiResponse_1.sendError)(res, "Authentication required", 401);
        return;
    }
    const workspaceId = workspace?._id || workspace;
    try {
        const member = await TeamMember_1.default.findOne({
            workspaceId,
            userId,
        });
        if (!member) {
            (0, apiResponse_1.sendError)(res, "Access denied to this workspace", 403);
            return;
        }
        req.memberRole = member.role;
        next();
    }
    catch (error) {
        (0, apiResponse_1.sendError)(res, "Error checking workspace access", 500);
    }
}
async function workspaceGuard(req, res, next) {
    try {
        await resolveWorkspace(req, res, async (err) => {
            if (err)
                return next(err);
            await checkWorkspaceAccess(req, res, next);
        });
    }
    catch (error) {
        (0, apiResponse_1.sendError)(res, "Error checking workspace access", 500);
    }
}
//# sourceMappingURL=workspace.middleware.js.map