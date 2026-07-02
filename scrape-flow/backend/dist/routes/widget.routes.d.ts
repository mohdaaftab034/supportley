import { z } from "zod";
declare const router: import("express-serve-static-core").Router;
export declare const widgetMessageSchema: z.ZodObject<{
    message: z.ZodString;
    conversationId: z.ZodOptional<z.ZodString>;
    sessionId: z.ZodOptional<z.ZodString>;
    previewBehavior: z.ZodOptional<z.ZodAny>;
}, "strip", z.ZodTypeAny, {
    message: string;
    conversationId?: string | undefined;
    sessionId?: string | undefined;
    previewBehavior?: any;
}, {
    message: string;
    conversationId?: string | undefined;
    sessionId?: string | undefined;
    previewBehavior?: any;
}>;
export default router;
//# sourceMappingURL=widget.routes.d.ts.map