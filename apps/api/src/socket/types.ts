import type { ClientToServerEvents, ServerToClientEvents, PublicUser } from '@retro/shared-types';

export type { ClientToServerEvents, ServerToClientEvents };

export interface SocketData {
  user: PublicUser;
}

import type { Server, Socket } from 'socket.io';

export type AppServer = Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;
export type AppSocket = Socket<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;
