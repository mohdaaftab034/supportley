"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProfileSchema = exports.loginSchema = exports.registerSchema = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const auth_controller_1 = require("../controllers/auth.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const router = (0, express_1.Router)();
exports.registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(100),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8).max(128),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string(),
});
exports.updateProfileSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(100).optional(),
    avatar: zod_1.z.string().optional(),
});
router.post("/register", rateLimiter_middleware_1.authLimiter, (0, validate_middleware_1.validate)(exports.registerSchema), auth_controller_1.register);
router.post("/login", rateLimiter_middleware_1.authLimiter, (0, validate_middleware_1.validate)(exports.loginSchema), auth_controller_1.login);
router.post("/logout", auth_middleware_1.authenticate, auth_controller_1.logout);
router.post("/refresh", rateLimiter_middleware_1.authLimiter, auth_controller_1.refreshToken);
router.post("/forgot-password", rateLimiter_middleware_1.authLimiter, auth_controller_1.forgotPassword);
router.post("/reset-password", rateLimiter_middleware_1.authLimiter, auth_controller_1.resetPassword);
router.get("/verify-email/:token", auth_controller_1.verifyEmail);
router.get("/me", auth_middleware_1.authenticate, auth_controller_1.getMe);
router.put("/me", auth_middleware_1.authenticate, (0, validate_middleware_1.validate)(exports.updateProfileSchema), auth_controller_1.updateMe);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map