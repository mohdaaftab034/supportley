"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWorkspaces = getWorkspaces;
exports.createWorkspace = createWorkspace;
exports.getWorkspace = getWorkspace;
exports.updateWorkspace = updateWorkspace;
exports.deleteWorkspace = deleteWorkspace;
exports.getUsage = getUsage;
const Workspace_1 = __importDefault(require("../models/Workspace"));
const TeamMember_1 = __importDefault(require("../models/TeamMember"));
const apiResponse_1 = require("../utils/apiResponse");
const slugify_1 = require("../utils/slugify");
async function getWorkspaces(req, res, next) {
    try {
        const memberships = await TeamMember_1.default.find({ userId: req.user?.userId }).populate("workspaceId");
        const workspaces = memberships.map((m) => ({
            ...m.workspaceId.toObject(),
            role: m.role,
        }));
        (0, apiResponse_1.sendSuccess)(res, workspaces);
    }
    catch (error) {
        next(error);
    }
}
async function createWorkspace(req, res, next) {
    try {
        const { name } = req.validatedBody;
        const workspace = await Workspace_1.default.create({
            name,
            slug: (0, slugify_1.generateUniqueSlug)(name),
            owner: req.user?.userId,
        });
        await TeamMember_1.default.create({
            workspaceId: workspace._id,
            userId: req.user?.userId,
            role: "owner",
            joinedAt: new Date(),
        });
        (0, apiResponse_1.sendSuccess)(res, workspace, 201);
    }
    catch (error) {
        next(error);
    }
}
async function getWorkspace(req, res, next) {
    try {
        const workspace = req.workspace;
        if (!workspace) {
            (0, apiResponse_1.sendError)(res, "Workspace not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, workspace);
    }
    catch (error) {
        next(error);
    }
}
async function updateWorkspace(req, res, next) {
    try {
        const workspace = await Workspace_1.default.findOneAndUpdate({ slug: req.params.slug }, req.validatedBody, { new: true });
        if (!workspace) {
            (0, apiResponse_1.sendError)(res, "Workspace not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, workspace);
    }
    catch (error) {
        next(error);
    }
}
async function deleteWorkspace(req, res, next) {
    try {
        const workspace = await Workspace_1.default.findOneAndDelete({ slug: req.params.slug, owner: req.user?.userId });
        if (!workspace) {
            (0, apiResponse_1.sendError)(res, "Workspace not found or not authorized", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, { message: "Workspace deleted" });
    }
    catch (error) {
        next(error);
    }
}
async function getUsage(req, res, next) {
    try {
        const workspace = req.workspace;
        if (!workspace) {
            (0, apiResponse_1.sendError)(res, "Workspace not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, workspace.usage);
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=workspace.controller.js.map