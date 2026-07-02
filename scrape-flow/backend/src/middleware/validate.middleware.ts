import { Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { AuthRequest } from "../types";
import { sendError } from "../utils/apiResponse";

export function validate(schema: ZodSchema, source: "body" | "query" | "params" = "body") {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      }));
      sendError(res, "Validation failed", 400, JSON.stringify(errors));
      return;
    }

    if (source === "body") {
      req.validatedBody = result.data;
    } else if (source === "query") {
      req.validatedQuery = result.data;
    } else {
      req.validatedParams = result.data;
    }

    next();
  };
}
