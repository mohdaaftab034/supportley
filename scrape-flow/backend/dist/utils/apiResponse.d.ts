import { Response } from "express";
import { ApiResponse } from "../types";
export declare function sendSuccess<T>(res: Response, data: T, statusCode?: number, meta?: ApiResponse["meta"]): void;
export declare function sendError(res: Response, error: string, statusCode?: number, message?: string): void;
export declare function sendPaginated<T>(res: Response, data: T[], total: number, page: number, limit: number): void;
//# sourceMappingURL=apiResponse.d.ts.map