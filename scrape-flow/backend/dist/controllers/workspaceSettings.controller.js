"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIdentity = getIdentity;
exports.updateIdentity = updateIdentity;
exports.uploadLogo = uploadLogo;
exports.removeLogo = removeLogo;
exports.updateCustomDomain = updateCustomDomain;
exports.verifyCustomDomain = verifyCustomDomain;
const Workspace_1 = __importDefault(require("../models/Workspace"));
const apiResponse_1 = require("../utils/apiResponse");
async function getIdentity(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const workspace = await Workspace_1.default.findById(workspaceId)
            .select("name slug logo color description website industry plan customDomain customDomainVerified")
            .lean();
        if (!workspace) {
            (0, apiResponse_1.sendError)(res, "Workspace not found", 404);
            return;
        }
        (0, apiResponse_1.sendSuccess)(res, {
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
    }
    catch (error) {
        next(error);
    }
}
async function updateIdentity(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const { name, description, website, industry, slug } = req.body;
        const update = {};
        if (name !== undefined) {
            if (name.trim().length < 2) {
                (0, apiResponse_1.sendError)(res, "Name too short", 400);
                return;
            }
            update.name = name.trim();
        }
        if (description !== undefined) {
            if (description.length > 200) {
                (0, apiResponse_1.sendError)(res, "Description max 200 chars", 400);
                return;
            }
            update.description = description.trim();
        }
        if (website !== undefined) {
            if (website && !/^https?:\/\/.+\..+/.test(website)) {
                (0, apiResponse_1.sendError)(res, "Invalid website URL", 400);
                return;
            }
            update.website = website.trim();
        }
        if (industry !== undefined)
            update.industry = industry;
        if (slug !== undefined) {
            const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
            if (cleanSlug.length < 3) {
                (0, apiResponse_1.sendError)(res, "Slug must be at least 3 characters", 400);
                return;
            }
            const exists = await Workspace_1.default.findOne({ slug: cleanSlug, _id: { $ne: workspaceId } });
            if (exists) {
                (0, apiResponse_1.sendError)(res, "This slug is already taken", 409);
                return;
            }
            update.slug = cleanSlug;
        }
        const workspace = await Workspace_1.default.findByIdAndUpdate(workspaceId, update, { new: true })
            .select("name slug description website industry");
        (0, apiResponse_1.sendSuccess)(res, { ...workspace, message: "Workspace updated successfully" });
    }
    catch (error) {
        next(error);
    }
}
async function uploadLogo(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        if (!req.file) {
            (0, apiResponse_1.sendError)(res, "No file uploaded", 400);
            return;
        }
        const logoUrl = req.file.path;
        await Workspace_1.default.findByIdAndUpdate(workspaceId, { logo: logoUrl });
        (0, apiResponse_1.sendSuccess)(res, { logo: logoUrl, message: "Logo updated" });
    }
    catch (error) {
        next(error);
    }
}
async function removeLogo(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        await Workspace_1.default.findByIdAndUpdate(workspaceId, { logo: null });
        (0, apiResponse_1.sendSuccess)(res, { message: "Logo removed" });
    }
    catch (error) {
        next(error);
    }
}
async function updateCustomDomain(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const { domain } = req.body;
        const workspace = await Workspace_1.default.findById(workspaceId);
        if (!workspace) {
            (0, apiResponse_1.sendError)(res, "Workspace not found", 404);
            return;
        }
        if (workspace.plan === "starter") {
            (0, apiResponse_1.sendError)(res, "Custom domain is a Pro feature. Please upgrade your plan.", 403);
            return;
        }
        if (!domain) {
            await Workspace_1.default.findByIdAndUpdate(workspaceId, {
                customDomain: null,
                customDomainVerified: false,
            });
            (0, apiResponse_1.sendSuccess)(res, { message: "Custom domain removed" });
            return;
        }
        const cleanDomain = domain.replace(/^https?:\/\//, "").replace(/\/$/, "").toLowerCase();
        if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanDomain)) {
            (0, apiResponse_1.sendError)(res, "Invalid domain format", 400);
            return;
        }
        await Workspace_1.default.findByIdAndUpdate(workspaceId, {
            customDomain: cleanDomain,
            customDomainVerified: false,
        });
        (0, apiResponse_1.sendSuccess)(res, {
            customDomain: cleanDomain,
            dnsInstructions: {
                type: "CNAME",
                name: cleanDomain,
                value: "app.supportley.ai",
            },
            message: "Domain saved. Add the CNAME record then click Verify.",
        });
    }
    catch (error) {
        next(error);
    }
}
async function verifyCustomDomain(req, res, next) {
    try {
        const workspaceId = req.workspace?._id || req.params.wId;
        const workspace = await Workspace_1.default.findById(workspaceId);
        if (!workspace?.customDomain) {
            (0, apiResponse_1.sendError)(res, "No custom domain set", 400);
            return;
        }
        try {
            const dns = await Promise.resolve().then(() => __importStar(require("dns/promises")));
            const records = await dns.resolveCname(workspace.customDomain);
            const isValid = records.some(r => r.includes("app.supportley.ai"));
            if (isValid) {
                await Workspace_1.default.findByIdAndUpdate(workspaceId, { customDomainVerified: true });
                (0, apiResponse_1.sendSuccess)(res, { verified: true, message: "Domain verified!" });
                return;
            }
            (0, apiResponse_1.sendSuccess)(res, { verified: false, message: "CNAME record not found yet. DNS changes can take up to 24 hours." });
        }
        catch {
            (0, apiResponse_1.sendSuccess)(res, { verified: false, message: "Could not resolve DNS. Please check your CNAME record." });
        }
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=workspaceSettings.controller.js.map