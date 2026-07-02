import crypto from "crypto";
import { Response, NextFunction } from "express";
import Chatbot from "../models/Chatbot";
import { sendSuccess, sendError } from "../utils/apiResponse";
import { AuthRequest } from "../types";

export async function getChatbots(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const chatbots = await Chatbot.find({ workspaceId: req.params.wId });
    sendSuccess(res, chatbots);
  } catch (error) {
    next(error);
  }
}

export async function createChatbot(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name } = req.validatedBody;
    const chatbot = await Chatbot.create({
      workspaceId: req.params.wId,
      name,
      embedCode: crypto.randomBytes(16).toString("hex"),
    });
    sendSuccess(res, chatbot, 201);
  } catch (error) {
    next(error);
  }
}

export async function getChatbot(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const chatbot = await Chatbot.findOne({ _id: req.params.id, workspaceId: req.params.wId });
    if (!chatbot) {
      sendError(res, "Chatbot not found", 404);
      return;
    }
    sendSuccess(res, chatbot);
  } catch (error) {
    next(error);
  }
}

export async function updateChatbot(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const chatbot = await Chatbot.findOneAndUpdate(
      { _id: req.params.id, workspaceId: req.params.wId },
      req.validatedBody,
      { new: true }
    );
    if (!chatbot) {
      sendError(res, "Chatbot not found", 404);
      return;
    }
    sendSuccess(res, chatbot);
  } catch (error) {
    next(error);
  }
}

export async function updateAppearance(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const chatbot = await Chatbot.findOneAndUpdate(
      { _id: req.params.id, workspaceId: req.params.wId },
      { appearance: req.validatedBody },
      { new: true }
    );
    if (!chatbot) {
      sendError(res, "Chatbot not found", 404);
      return;
    }
    sendSuccess(res, chatbot);
  } catch (error) {
    next(error);
  }
}

export async function updateBehavior(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    // Use $set with individual field paths so we don't nuke fields
    // that weren't sent in the request (e.g. allowAIOutsideHours).
    const updateFields: Record<string, any> = {};
    for (const [key, value] of Object.entries(req.validatedBody)) {
      updateFields[`behavior.${key}`] = value;
    }
    const chatbot = await Chatbot.findOneAndUpdate(
      { _id: req.params.id, workspaceId: req.params.wId },
      { $set: updateFields },
      { new: true }
    );
    if (!chatbot) {
      sendError(res, "Chatbot not found", 404);
      return;
    }
    sendSuccess(res, chatbot);
  } catch (error) {
    next(error);
  }
}

export async function deleteChatbot(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const chatbot = await Chatbot.findOneAndDelete({ _id: req.params.id, workspaceId: req.params.wId });
    if (!chatbot) {
      sendError(res, "Chatbot not found", 404);
      return;
    }
    sendSuccess(res, { message: "Chatbot deleted" });
  } catch (error) {
    next(error);
  }
}

export async function regenerateId(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const chatbot = await Chatbot.findOneAndUpdate(
      { _id: req.params.id, workspaceId: req.params.wId },
      { embedCode: crypto.randomBytes(16).toString("hex") },
      { new: true }
    );
    if (!chatbot) {
      sendError(res, "Chatbot not found", 404);
      return;
    }
    sendSuccess(res, { embedCode: chatbot.embedCode });
  } catch (error) {
    next(error);
  }
}
