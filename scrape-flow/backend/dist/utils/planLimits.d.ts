import { PLAN_LIMITS } from "../config/constants";
export declare function checkPlanLimit(workspaceId: string, resource: keyof typeof PLAN_LIMITS.starter): Promise<boolean>;
export declare function getResourceCount(workspaceId: string, model: any, additionalFilter?: Record<string, any>): Promise<number>;
//# sourceMappingURL=planLimits.d.ts.map