import { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { verifySocketToken } from "./middleware/socketAuth.middleware";

let io: Server;

export function initSocket(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "*",
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  io.use(verifySocketToken);

  io.on("connection", (socket) => {
    const userId = socket.data.userId;
    const workspaceId = socket.handshake.query.workspaceId as string;
    const isWidget = socket.data.isWidget;

    if (isWidget) {
      // Widget connection — auto-join the conversation room to receive agent replies
      socket.join(`conversation:${socket.data.conversationId}`);
      return;
    }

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

    socket.on("conversation:join", (conversationId: string) => {
      socket.join(`conversation:${conversationId}`);
    });

    socket.on("conversation:leave", (conversationId: string) => {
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

export function getIO(): Server {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
}

export function emitToWorkspace(workspaceId: string, event: string, data: any): void {
  io?.to(`workspace:${workspaceId}`).emit(event, data);
}

export function emitToConversation(conversationId: string, event: string, data: any): void {
  io?.to(`conversation:${conversationId}`).emit(event, data);
}

export function emitToUser(userId: string, event: string, data: any): void {
  io?.to(`user:${userId}`).emit(event, data);
}
