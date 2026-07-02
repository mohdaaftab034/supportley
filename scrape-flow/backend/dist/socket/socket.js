"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSocket = initSocket;
exports.getIO = getIO;
exports.emitToWorkspace = emitToWorkspace;
exports.emitToConversation = emitToConversation;
exports.emitToUser = emitToUser;
const socket_io_1 = require("socket.io");
const socketAuth_middleware_1 = require("./middleware/socketAuth.middleware");
let io;
function initSocket(httpServer) {
    io = new socket_io_1.Server(httpServer, {
        cors: {
            origin: process.env.FRONTEND_URL || "*",
            credentials: true,
        },
        transports: ["websocket", "polling"],
    });
    io.use(socketAuth_middleware_1.verifySocketToken);
    io.on("connection", (socket) => {
        const userId = socket.data.userId;
        const workspaceId = socket.handshake.query.workspaceId;
        if (workspaceId) {
            socket.join(`workspace:${workspaceId}`);
        }
        socket.join(`user:${userId}`);
        socket.on("presence:online", () => {
            io.to(`workspace:${workspaceId}`).emit("presence:update", {
                userId,
                status: "online",
            });
        });
        socket.on("conversation:join", (conversationId) => {
            socket.join(`conversation:${conversationId}`);
        });
        socket.on("conversation:leave", (conversationId) => {
            socket.leave(`conversation:${conversationId}`);
        });
        // Widget user typing
        socket.on("widget:typing:start", ({ conversationId, workspaceId }) => {
            io.to(`workspace:${workspaceId}`).emit("contact:typing", { conversationId });
        });
        socket.on("widget:typing:stop", ({ conversationId, workspaceId }) => {
            io.to(`workspace:${workspaceId}`).emit("contact:typing:stop", { conversationId });
        });
        // Agent typing
        socket.on("agent:typing:start", ({ conversationId }) => {
            socket.to(`conversation:${conversationId}`).emit("agent:typing", { userId });
        });
        socket.on("agent:typing:stop", ({ conversationId }) => {
            socket.to(`conversation:${conversationId}`).emit("agent:typing:stop", { userId });
        });
        socket.on("disconnect", () => {
            io.to(`workspace:${workspaceId}`).emit("presence:update", {
                userId,
                status: "offline",
            });
        });
    });
    return io;
}
function getIO() {
    if (!io) {
        throw new Error("Socket.io not initialized");
    }
    return io;
}
function emitToWorkspace(workspaceId, event, data) {
    io?.to(`workspace:${workspaceId}`).emit(event, data);
}
function emitToConversation(conversationId, event, data) {
    io?.to(`conversation:${conversationId}`).emit(event, data);
}
function emitToUser(userId, event, data) {
    io?.to(`user:${userId}`).emit(event, data);
}
//# sourceMappingURL=socket.js.map