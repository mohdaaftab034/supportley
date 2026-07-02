import { z } from "zod";
declare const router: import("express-serve-static-core").Router;
export declare const sendMessageSchema: z.ZodObject<{
    content: z.ZodString;
    type: z.ZodOptional<z.ZodEnum<["text", "image", "file"]>>;
}, "strip", z.ZodTypeAny, {
    content: string;
    type?: "text" | "image" | "file" | undefined;
}, {
    content: string;
    type?: "text" | "image" | "file" | undefined;
}>;
export default router;
//# sourceMappingURL=conversation.routes.d.ts.map