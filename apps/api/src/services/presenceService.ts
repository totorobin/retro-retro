import type { PublicUser, SquadPresence } from '@retro/shared-types';

/**
 * Registre de présence en mémoire (une instance par processus).
 * - participants d'un board : socketId → utilisateur
 * - connexions d'une squad : socketId → userId (page d'accueil)
 */
export function createPresenceRegistry() {
  const boardOfSocket = new Map<string, { boardId: string; squadId: string; user: PublicUser }>();
  const boardParticipants = new Map<string, Map<string, PublicUser>>();
  const squadOfSocket = new Map<string, { squadId: string; userId: string }>();

  return {
    joinBoard(socketId: string, boardId: string, squadId: string, user: PublicUser): PublicUser[] {
      this.leaveBoard(socketId);
      boardOfSocket.set(socketId, { boardId, squadId, user });
      const room = boardParticipants.get(boardId) ?? new Map<string, PublicUser>();
      room.set(socketId, user);
      boardParticipants.set(boardId, room);
      return [...room.values()];
    },

    /** Retire le socket du board ; renvoie le board quitté et l'utilisateur s'il n'est plus connecté ailleurs. */
    leaveBoard(socketId: string): { boardId: string; userId: string; userStillConnected: boolean } | null {
      const current = boardOfSocket.get(socketId);
      if (!current) return null;
      boardOfSocket.delete(socketId);
      const room = boardParticipants.get(current.boardId);
      room?.delete(socketId);
      if (room && room.size === 0) boardParticipants.delete(current.boardId);
      const userStillConnected = [...(room?.values() ?? [])].some((u) => u.id === current.user.id);
      return { boardId: current.boardId, userId: current.user.id, userStillConnected };
    },

    boardParticipants(boardId: string): PublicUser[] {
      return [...(boardParticipants.get(boardId)?.values() ?? [])];
    },

    boardOf(socketId: string) {
      return boardOfSocket.get(socketId) ?? null;
    },

    joinSquad(socketId: string, squadId: string, userId: string): void {
      squadOfSocket.set(socketId, { squadId, userId });
    },

    /** Retire le socket de la squad et renvoie l'identifiant de la squad quittée (ou `null`). */
    leaveSquad(socketId: string): string | null {
      const squadId = squadOfSocket.get(socketId)?.squadId ?? null;
      squadOfSocket.delete(socketId);
      return squadId;
    },

    squadPresence(squadId: string): SquadPresence {
      const onlineUserIds = new Set<string>();
      for (const entry of squadOfSocket.values()) {
        if (entry.squadId === squadId) onlineUserIds.add(entry.userId);
      }
      const boardViewers: Record<string, number> = {};
      for (const [boardId, room] of boardParticipants) {
        const squadOfBoard = [...boardOfSocket.values()].find((b) => b.boardId === boardId)?.squadId;
        if (squadOfBoard === squadId) {
          boardViewers[boardId] = new Set([...room.values()].map((u) => u.id)).size;
        }
      }
      return { squadId, onlineUserIds: [...onlineUserIds], boardViewers };
    },
  };
}

export type PresenceRegistry = ReturnType<typeof createPresenceRegistry>;
export const presence = createPresenceRegistry();
