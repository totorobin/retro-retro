import { io, type Socket } from 'socket.io-client';
import type { ClientToServerEvents, ServerToClientEvents } from '@retro/shared-types';

export type RetroSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: RetroSocket | null = null;

/** Connexion Socket.io unique pour toute l'application (même origine via le proxy Vite). */
export function getSocket(): RetroSocket {
  if (!socket) {
    socket = io({ withCredentials: true, path: '/socket.io' });
  }
  return socket;
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}
