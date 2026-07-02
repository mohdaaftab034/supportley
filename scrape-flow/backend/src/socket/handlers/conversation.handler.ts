import { Socket } from "socket.io";

export function registerConversationHandlers(socket: Socket): void {
  socket.on("conversation:join", (conversationId: string) => {
    socket.join(`conversation:${conversationId}`);
  });

  socket.on("conversation:leave", (conversationId: string) => {
    socket.leave(`conversation:${conversationId}`);
  });

  socket.on("typing:start", ({ conversationId }: { conversationId: string }) => {
    socket.to(`conversation:${conversationId}`).emit("typing:start", {
      userId: socket.data.userId,
    });
  });

  socket.on("typing:stop", ({ conversationId }: { conversationId: string }) => {
    socket.to(`conversation:${conversationId}`).emit("typing:stop", {
      userId: socket.data.userId,
    });
  });
}
