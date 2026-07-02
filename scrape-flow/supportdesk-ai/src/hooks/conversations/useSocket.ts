'use client';
import { useEffect, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { getSocket, getGlobalSocket } from '@/lib/socket';

function getAccessTokenFallback(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
}

export function useSocket(workspaceId: string): Socket | null {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const token = getAccessTokenFallback();
    if (!token || !workspaceId) return;

    const socket = getSocket(token, workspaceId);
    socketRef.current = socket;

    return () => {
      // Don't disconnect on unmount — keep alive for other components
    };
  }, [workspaceId]);

  return socketRef.current;
}

export function useSocketEvent(event: string, handler: (...args: any[]) => void, deps: any[] = []) {
  useEffect(() => {
    const socket = getGlobalSocket();
    if (!socket) return;

    socket.on(event, handler);
    return () => {
      socket.off(event, handler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, ...deps]);
}
