"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBilling = getBilling;
exports.getInvoices = getInvoices;
exports.updatePlan = updatePlan;
const Workspace_1 = __importDefault(require("../models/Workspace"));
const apiResponse_1 = require("../utils/apiResponse");
async function getBilling(req, res, next) {
    try {
        const workspace = await Workspace_1.default.findById(req.params.wId).select("plan planExpiresAt usage");
        if (!workspace) {
            (0, apiResponse_1.sendError)(res, "Workspace not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, workspace);
    }
    catch (error) {
        next(error);
    }
}
async function getInvoices(req, res, next) {
    try {
        (0, apiResponse_1.sendSuccess)(res, { invoices: [], message: "Invoices system coming soon" });
    }
    catch (error) {
        next(error);
    }
}
async function updatePlan(req, res, next) {
    try {
        const { plan } = req.body;
        const validPlans = ["starter", "pro", "enterprise"];
        if (!validPlans.includes(plan)) {
            (0, apiResponse_1.sendError)(res, "Invalid plan", 400);
            return;
        }
        const workspace = await Workspace_1.default.findOneAndUpdate({ _id: req.params.wId }, { plan }, { new: true });
        if (!workspace) {
            (0, apiResponse_1.sendError)(res, "Workspace not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, workspace);
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=billing.controller.js.map