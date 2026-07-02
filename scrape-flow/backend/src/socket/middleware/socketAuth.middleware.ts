import { Socket } from "socket.io";
import { verifyAccessToken } from "../../utils/jwt";
import Conversation from "../../models/Conversation";

export async function verifySocketToken(socket: Socket, next: (err?: Error) => void): Promise<void> {
  // Widget connection — authenticate via conversationId
  const widgetToken = socket.handshake.auth.widgetToken || socket.handshake.query.widgetToken;
  if (widgetToken) {
    try {
      const conversation = await Conversation.findById(widgetToken);
      if (!conversation) {
        return next(new Error("Invalid conversation"));
      }
      socket.data.conversationId = widgetToken;
      socket.data.isWidget = true;
      socket.data.workspaceId = conversation.workspaceId.toString();
      return next();
    } catch {
      return next(new Error("Invalid widget token"));
    }
  }

  // Dashboard agent connection — authenticate via JWT
  const token = socket.handshake.auth.token || socket.handshake.query.token;
  if (!token) {
    return next(new Error("Authentication required"));
  }

  try {
    const decoded = verifyAccessToken(token as string);
    socket.data.userId = decoded.userId;
    next();
  } catch {
    next(new Error("Invalid token"));
  }
}
