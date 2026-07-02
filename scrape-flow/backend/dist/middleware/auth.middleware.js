"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
exports.optionalAuth = optionalAuth;
const jwt_1 = require("../utils/jwt");
const apiResponse_1 = require("../utils/apiResponse");
function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        (0, apiResponse_1.sendError)(res, "Authentication required", 401);
        return;
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = (0, jwt_1.verifyAccessToken)(token);
        req.user = decoded;
        next();
    }
    catch (error) {
        if (error.name === "TokenExpiredError") {
            (0, apiResponse_1.sendError)(res, "Token expired", 401);
        }
        else {
            (0, apiResponse_1.sendError)(res, "Invalid token", 401);
        }
    }
}
function optionalAuth(req, _res, next) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.split(" ")[1];
        try {
            const decoded = (0, jwt_1.verifyAccessToken)(token);
            req.user = decoded;
        }
        catch {
            // Ignore invalid tokens for optional auth
        }
    }
    next();
}
//# sourceMappingURL=auth.middleware.js.map