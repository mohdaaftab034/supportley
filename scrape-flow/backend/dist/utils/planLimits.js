"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkPlanLimit = checkPlanLimit;
exports.getResourceCount = getResourceCount;
const constants_1 = require("../config/constants");
const Workspace_1 = __importDefault(require("../models/Workspace"));
async function checkPlanLimit(workspaceId, resource) {
    const workspace = await Workspace_1.default.findById(workspaceId);
    if (!workspace)
        return false;
    const limit = constants_1.PLAN_LIMITS[workspace.plan]?.[resource];
    if (limit === undefined)
        return false;
    if (limit === Infinity)
        return true;
    switch (resource) {
        case "conversationsPerMonth":
            return workspace.usage.conversationsThisMonth < limit;
        case "teamMembers": {
            const count = await Workspace_1.default.aggregate([
                { $match: { _id: workspace._id } },
                {
                    $lookup: {
                        from: "teammembers",
                        localField: "_id",
                        foreignField: "workspaceId",
                        as: "members",
                    },
                },
                { $project: { count: { $size: "$members" } } },
            ]);
            return (count[0]?.count ?? 0) < limit;
        }
        case "storageGB":
            return workspace.usage.storageUsedMB < limit * 1024;
        case "apiCallsPerMonth":
            return workspace.usage.apiCallsThisMonth < limit;
        default:
            return true;
    }
}
async function getResourceCount(workspaceId, model, additionalFilter = {}) {
    return model.countDocuments({ workspaceId, ...additionalFilter });
}
//# sourceMappingURL=planLimits.js.map