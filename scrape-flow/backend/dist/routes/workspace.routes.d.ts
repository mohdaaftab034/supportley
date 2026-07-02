import { z } from "zod";
declare const router: import("express-serve-static-core").Router;
export declare const createWorkspaceSchema: z.ZodObject<{
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
}, {
    name: string;
}>;
export declare const updateWorkspaceSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    logo: z.ZodOptional<z.ZodString>;
    website: z.ZodOptional<z.ZodString>;
    industry: z.ZodOptional<z.ZodString>;
    timezone: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    website?: string | undefined;
    name?: string | undefined;
    logo?: string | undefined;
    industry?: string | undefined;
    timezone?: string | undefined;
}, {
    website?: string | undefined;
    name?: string | undefined;
    logo?: string | undefined;
    industry?: string | undefined;
    timezone?: string | undefined;
}>;
export default router;
//# sourceMappingURL=workspace.routes.d.ts.map