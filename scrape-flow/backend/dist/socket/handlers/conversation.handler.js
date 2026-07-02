"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerConversationHandlers = registerConversationHandlers;
function registerConversationHandlers(socket) {
    socket.on("conversation:join", (conversationId) => {
        socket.join(`conversation:${conversationId}`);
    });
    socket.on("conversation:leave", (conversationId) => {
        socket.leave(`conversation:${conversationId}`);
    });
    socket.on("typing:start", ({ conversationId }) => {
        socket.to(`conversation:${conversationId}`).emit("typing:start", {
            userId: socket.data.userId,
        });
    });
    socket.on("typing:stop", ({ conversationId }) => {
        socket.to(`conversation:${conversationId}`).emit("typing:stop", {
            userId: socket.data.userId,
        });
    });
}
//# sourceMappingURL=conversation.handler.js.map