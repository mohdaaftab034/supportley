import { PLAN_LIMITS } from "../config/constants";
import Workspace from "../models/Workspace";
import { Plan } from "../types";

export async function checkPlanLimit(
  workspaceId: string,
  resource: keyof typeof PLAN_LIMITS.starter
): Promise<boolean> {
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) return false;

  const limit = PLAN_LIMITS[workspace.plan as Plan]?.[resource];
  if (limit === undefined) return false;
  if (limit === Infinity) return true;

  switch (resource) {
    case "conversationsPerMonth":
      return workspace.usage.conversationsThisMonth < limit;
    case "teamMembers": {
      const count = await Workspace.aggregate([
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

export async function getResourceCount(
  workspaceId: string,
  model: any,
  additionalFilter: Record<string, any> = {}
): Promise<number> {
  return model.countDocuments({ workspaceId, ...additionalFilter });
}
