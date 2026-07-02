import { z } from "zod";
declare const router: import("express-serve-static-core").Router;
export declare const createChatbotSchema: z.ZodObject<{
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
}, {
    name: string;
}>;
export declare const updateChatbotSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    allowedDomains: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    isActive?: boolean | undefined;
    allowedDomains?: string[] | undefined;
}, {
    name?: string | undefined;
    isActive?: boolean | undefined;
    allowedDomains?: string[] | undefined;
}>;
export default router;
//# sourceMappingURL=chatbot.routes.d.ts.map