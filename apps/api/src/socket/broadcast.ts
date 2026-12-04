import type { AppServer } from './types';
import type { ServerToClientEvents } from '@retro/shared-types';

let io: AppServer | null = null;

/** Émetteur non typé : le typage des événements est assuré par `emitToBoard` / `emitToSquad`. */
type RoomEmitter = { to(room: string): { emit(event: string, ...args: unknown[]): void } };
const emitter = (): RoomEmitter | null => io as unknown as RoomEmitter | null;

/** Enregistre l'instance Socket.io pour que les services puissent diffuser (ex. verrous expirés). */
export function setIo(server: AppServer): void {
  io = server;
}

export const boardRoom = (boardId: string) => `board:${boardId}`;
export const squadRoom = (squadId: string) => `squad:${squadId}`;

export function emitToBoard<E extends keyof ServerToClientEvents>(
  boardId: string,
  event: E,
  ...args: Parameters<ServerToClientEvents[E]>
): void {
  emitter()?.to(boardRoom(boardId)).emit(event, ...args);
}

export function emitToSquad<E extends keyof ServerToClientEvents>(
  squadId: string,
  event: E,
  ...args: Parameters<ServerToClientEvents[E]>
): void {
  emitter()?.to(squadRoom(squadId)).emit(event, ...args);
}
