"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifySocketToken = verifySocketToken;
const jwt_1 = require("../../utils/jwt");
function verifySocketToken(socket, next) {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) {
        next(new Error("Authentication required"));
        return;
    }
    try {
        const decoded = (0, jwt_1.verifyAccessToken)(token);
        socket.data.userId = decoded.userId;
        next();
    }
    catch {
        next(new Error("Invalid token"));
    }
}
//# sourceMappingURL=socketAuth.middleware.js.map