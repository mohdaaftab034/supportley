import { Response, NextFunction } from "express";
import Workspace from "../models/Workspace";
import { sendSuccess, sendError } from "../utils/apiResponse";
import { AuthRequest } from "../types";

export async function getBilling(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspace = await Workspace.findById(req.params.wId).select("plan planExpiresAt usage");
    if (!workspace) {
      sendError(res, "Workspace not found", 404);
      return;
    }
    sendSuccess(res, workspace);
  } catch (error) {
    next(error);
  }
}

export async function getInvoices(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    sendSuccess(res, { invoices: [], message: "Invoices system coming soon" });
  } catch (error) {
    next(error);
  }
}

export async function updatePlan(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { plan } = req.body;
    const validPlans = ["starter", "pro", "enterprise"];

    if (!validPlans.includes(plan)) {
      sendError(res, "Invalid plan", 400);
      return;
    }

    const workspace = await Workspace.findOneAndUpdate(
      { _id: req.params.wId },
      { plan },
      { new: true }
    );

    if (!workspace) {
      sendError(res, "Workspace not found", 404);
      return;
    }

    sendSuccess(res, workspace);
  } catch (error) {
    next(error);
  }
}
