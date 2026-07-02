import { Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { AuthRequest } from "../types";
export declare function validate(schema: ZodSchema, source?: "body" | "query" | "params"): (req: AuthRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=validate.middleware.d.ts.map