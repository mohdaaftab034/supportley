import { Response, NextFunction } from "express";
import Workspace from "../models/Workspace";
import { sendSuccess, sendError } from "../utils/apiResponse";
import { AuthRequest } from "../types";

export async function getIdentity(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;

    const workspace = await Workspace.findById(workspaceId)
      .select("name slug logo color description website industry plan customDomain customDomainVerified")
      .lean();

    if (!workspace) {
      sendError(res, "Workspace not found", 404);
      return;
    }

    sendSuccess(res, {
      name: workspace.name,
      slug: workspace.slug,
      logo: workspace.logo,
      color: workspace.color,
      description: workspace.description || "",
      website: workspace.website || "",
      industry: workspace.industry || "",
      plan: workspace.plan,
      customDomain: workspace.customDomain || null,
      customDomainVerified: workspace.customDomainVerified || false,
      customDomainAllowed: workspace.plan !== "starter",
    });
  } catch (error) {
    next(error);
  }
}

export async function updateIdentity(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;
    const { name, description, website, industry, slug } = req.body;

    const update: Record<string, any> = {};

    if (name !== undefined) {
      if (name.trim().length < 2) {
        sendError(res, "Name too short", 400);
        return;
      }
      update.name = name.trim();
    }

    if (description !== undefined) {
      if (description.length > 200) {
        sendError(res, "Description max 200 chars", 400);
        return;
      }
      update.description = description.trim();
    }

    if (website !== undefined) {
      if (website && !/^https?:\/\/.+\..+/.test(website)) {
        sendError(res, "Invalid website URL", 400);
        return;
      }
      update.website = website.trim();
    }

    if (industry !== undefined) update.industry = industry;

    if (slug !== undefined) {
      const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
      if (cleanSlug.length < 3) {
        sendError(res, "Slug must be at least 3 characters", 400);
        return;
      }
      const exists = await Workspace.findOne({ slug: cleanSlug, _id: { $ne: workspaceId } });
      if (exists) {
        sendError(res, "This slug is already taken", 409);
        return;
      }
      update.slug = cleanSlug;
    }

    const workspace = await Workspace.findByIdAndUpdate(workspaceId, update, { new: true })
      .select("name slug description website industry");

    sendSuccess(res, { ...workspace, message: "Workspace updated successfully" });
  } catch (error) {
    next(error);
  }
}

export async function uploadLogo(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;

    if (!req.file) {
      sendError(res, "No file uploaded", 400);
      return;
    }

    const logoUrl = (req.file as any).path;
    await Workspace.findByIdAndUpdate(workspaceId, { logo: logoUrl });

    sendSuccess(res, { logo: logoUrl, message: "Logo updated" });
  } catch (error) {
    next(error);
  }
}

export async function removeLogo(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;
    await Workspace.findByIdAndUpdate(workspaceId, { logo: null });
    sendSuccess(res, { message: "Logo removed" });
  } catch (error) {
    next(error);
  }
}

export async function updateCustomDomain(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;
    const { domain } = req.body;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      sendError(res, "Workspace not found", 404);
      return;
    }

    if (workspace.plan === "starter") {
      sendError(res, "Custom domain is a Pro feature. Please upgrade your plan.", 403);
      return;
    }

    if (!domain) {
      await Workspace.findByIdAndUpdate(workspaceId, {
        customDomain: null,
        customDomainVerified: false,
      });
      sendSuccess(res, { message: "Custom domain removed" });
      return;
    }

    const cleanDomain = domain.replace(/^https?:\/\//, "").replace(/\/$/, "").toLowerCase();

    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanDomain)) {
      sendError(res, "Invalid domain format", 400);
      return;
    }

    await Workspace.findByIdAndUpdate(workspaceId, {
      customDomain: cleanDomain,
      customDomainVerified: false,
    });

    sendSuccess(res, {
      customDomain: cleanDomain,
      dnsInstructions: {
        type: "CNAME",
        name: cleanDomain,
        value: "app.supportley.ai",
      },
      message: "Domain saved. Add the CNAME record then click Verify.",
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyCustomDomain(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const workspaceId = req.workspace?._id || req.params.wId;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace?.customDomain) {
      sendError(res, "No custom domain set", 400);
      return;
    }

    try {
      const dns = await import("dns/promises");
      const records = await dns.resolveCname(workspace.customDomain);
      const isValid = records.some(r => r.includes("app.supportley.ai"));

      if (isValid) {
        await Workspace.findByIdAndUpdate(workspaceId, { customDomainVerified: true });
        sendSuccess(res, { verified: true, message: "Domain verified!" });
        return;
      }

      sendSuccess(res, { verified: false, message: "CNAME record not found yet. DNS changes can take up to 24 hours." });
    } catch {
      sendSuccess(res, { verified: false, message: "Could not resolve DNS. Please check your CNAME record." });
    }
  } catch (error) {
    next(error);
  }
}
