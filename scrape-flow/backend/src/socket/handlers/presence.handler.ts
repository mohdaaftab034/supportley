import { Socket } from "socket.io";

export function registerPresenceHandlers(socket: Socket): void {
  const workspaceId = socket.handshake.query.workspaceId as string;

  socket.on("presence:online", () => {
    socket.to(`workspace:${workspaceId}`).emit("presence:update", {
      userId: socket.data.userId,
      status: "online",
    });
  });
}
