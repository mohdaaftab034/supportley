import { io, Socket } from 'socket.io-client';

const SOCKET_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace('/api', '');

let globalSocket: Socket | null = null;

export function getSocket(token: string, workspaceId: string): Socket {
  if (globalSocket?.connected) {
    return globalSocket;
  }
  if (globalSocket) {
    globalSocket.disconnect();
  }
  globalSocket = io(SOCKET_URL, {
    auth: { token },
    query: { workspaceId },
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });
  return globalSocket;
}

export function disconnectSocket() {
  if (globalSocket) {
    globalSocket.disconnect();
    globalSocket = null;
  }
}

export function getGlobalSocket() {
  return globalSocket;
}
