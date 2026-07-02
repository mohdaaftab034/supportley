"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerPresenceHandlers = registerPresenceHandlers;
function registerPresenceHandlers(socket) {
    const workspaceId = socket.handshake.query.workspaceId;
    socket.on("presence:online", () => {
        socket.to(`workspace:${workspaceId}`).emit("presence:update", {
            userId: socket.data.userId,
            status: "online",
        });
    });
}
//# sourceMappingURL=presence.handler.js.map