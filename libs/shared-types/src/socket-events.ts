import type {
  BoardElement,
  BoardMode,
  ElementPatch,
  Cursor,
  ElementType,
  LaserStroke,
  PublicUser,
  Reaction,
  TimerState,
} from './models';

/** Événements émis par le client vers le serveur. */
export interface ClientToServerEvents {
  'board:join': (payload: { boardId: string }) => void;
  'board:leave': (payload: { boardId: string }) => void;
  'squad:join': (payload: { squadId: string }) => void;
  'cursor:move': (payload: { boardId: string; x: number; y: number }) => void;
  'element:update': (payload: { boardId: string; elementId: string; changes: ElementPatch }) => void;
  'element:lock': (payload: { boardId: string; elementId: string }) => void;
  'element:unlock': (payload: { boardId: string; elementId: string }) => void;
  'element:react': (payload: { boardId: string; elementId: string; emoji: string }) => void;
  'element:delete': (payload: { boardId: string; elementId: string }) => void;
  'postits:revealAll': (payload: { boardId: string }) => void;
  'laser:draw': (payload: { boardId: string; points: number[] }) => void;
  'laser:end': (payload: { boardId: string }) => void;
  'timer:start': (payload: { boardId: string; duration: number }) => void;
  'timer:pause': (payload: { boardId: string }) => void;
  'timer:resume': (payload: { boardId: string }) => void;
  'timer:stop': (payload: { boardId: string }) => void;
}

/** Présence d'une squad : utilisateurs connectés et nombre de connectés par board. */
export interface SquadPresence {
  squadId: string;
  onlineUserIds: string[];
  boardViewers: Record<string, number>;
}

/** Événements émis par le serveur vers les clients. */
export interface ServerToClientEvents {
  'board:participants': (payload: { boardId: string; participants: PublicUser[] }) => void;
  'board:userJoined': (payload: { boardId: string; user: PublicUser }) => void;
  'board:userLeft': (payload: { boardId: string; userId: string }) => void;
  'board:modeChanged': (payload: { boardId: string; mode: BoardMode }) => void;
  'board:thumbnailUpdated': (payload: { boardId: string; thumbnailUrl: string }) => void;
  'cursor:update': (payload: Cursor & { boardId: string }) => void;
  'cursor:remove': (payload: { userId: string }) => void;
  'element:create': (element: BoardElement) => void;
  'element:update': (payload: { elementId: string; changes: ElementPatch }) => void;
  'element:delete': (payload: { elementId: string }) => void;
  'element:reactions': (payload: { elementId: string; reactions: Reaction[] }) => void;
  'postits:revealed': (payload: { userId: string }) => void;
  'laser:draw': (payload: LaserStroke & { boardId: string }) => void;
  'laser:end': (payload: { userId: string; timestamp: number }) => void;
  'timer:state': (payload: { boardId: string; timer: TimerState | null }) => void;
  'squad:presence': (payload: SquadPresence) => void;
  'error:action': (payload: { message: string; elementType?: ElementType }) => void;
}
