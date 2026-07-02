import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function getWidgetConfig(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function createWidgetSession(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function sendWidgetMessage(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function submitLead(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function submitCSAT(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=widget.controller.d.ts.map