import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function getBilling(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getInvoices(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updatePlan(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=billing.controller.d.ts.map