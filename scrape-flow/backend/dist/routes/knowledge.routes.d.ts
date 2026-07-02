import { z } from "zod";
declare const router: import("express-serve-static-core").Router;
export declare const urlSourceSchema: z.ZodObject<{
    name: z.ZodString;
    url: z.ZodString;
    crawlSettings: z.ZodOptional<z.ZodObject<{
        maxDepth: z.ZodDefault<z.ZodNumber>;
        includePaths: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        excludePaths: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        autoSyncInterval: z.ZodDefault<z.ZodNumber>;
        respectRobots: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        maxDepth: number;
        includePaths: string[];
        excludePaths: string[];
        autoSyncInterval: number;
        respectRobots: boolean;
    }, {
        maxDepth?: number | undefined;
        includePaths?: string[] | undefined;
        excludePaths?: string[] | undefined;
        autoSyncInterval?: number | undefined;
        respectRobots?: boolean | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    url: string;
    crawlSettings?: {
        maxDepth: number;
        includePaths: string[];
        excludePaths: string[];
        autoSyncInterval: number;
        respectRobots: boolean;
    } | undefined;
}, {
    name: string;
    url: string;
    crawlSettings?: {
        maxDepth?: number | undefined;
        includePaths?: string[] | undefined;
        excludePaths?: string[] | undefined;
        autoSyncInterval?: number | undefined;
        respectRobots?: boolean | undefined;
    } | undefined;
}>;
export declare const articleSchema: z.ZodObject<{
    title: z.ZodString;
    content: z.ZodString;
}, "strip", z.ZodTypeAny, {
    content: string;
    title: string;
}, {
    content: string;
    title: string;
}>;
export declare const updateKnowledgeSourceSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    url: z.ZodOptional<z.ZodString>;
    crawlSettings: z.ZodOptional<z.ZodObject<{
        maxDepth: z.ZodOptional<z.ZodNumber>;
        includePaths: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        excludePaths: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        autoSyncInterval: z.ZodOptional<z.ZodNumber>;
        respectRobots: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        maxDepth?: number | undefined;
        includePaths?: string[] | undefined;
        excludePaths?: string[] | undefined;
        autoSyncInterval?: number | undefined;
        respectRobots?: boolean | undefined;
    }, {
        maxDepth?: number | undefined;
        includePaths?: string[] | undefined;
        excludePaths?: string[] | undefined;
        autoSyncInterval?: number | undefined;
        respectRobots?: boolean | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    url?: string | undefined;
    crawlSettings?: {
        maxDepth?: number | undefined;
        includePaths?: string[] | undefined;
        excludePaths?: string[] | undefined;
        autoSyncInterval?: number | undefined;
        respectRobots?: boolean | undefined;
    } | undefined;
}, {
    name?: string | undefined;
    url?: string | undefined;
    crawlSettings?: {
        maxDepth?: number | undefined;
        includePaths?: string[] | undefined;
        excludePaths?: string[] | undefined;
        autoSyncInterval?: number | undefined;
        respectRobots?: boolean | undefined;
    } | undefined;
}>;
export default router;
//# sourceMappingURL=knowledge.routes.d.ts.map