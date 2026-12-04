import { assertMember } from '../services/squadService';
import { presence } from '../services/presenceService';
import { emitToSquad, squadRoom } from './broadcast';
import { safeHandler } from './safeHandler';
import { toObjectId } from '../utils/ids';
import type { AppSocket } from './types';

/** Présence sur la page d'accueil d'une squad (membres connectés, boards actifs). */
export function registerSquadHandlers(socket: AppSocket): void {
  socket.on(
    'squad:join',
    safeHandler(socket, async ({ squadId }: { squadId: string }) => {
      const id = toObjectId(squadId, 'squadId');
      await assertMember(id, socket.data.user.id);
      const previous = presence.leaveSquad(socket.id);
      if (previous) await socket.leave(squadRoom(previous));
      presence.joinSquad(socket.id, squadId, socket.data.user.id);
      await socket.join(squadRoom(squadId));
      emitToSquad(squadId, 'squad:presence', presence.squadPresence(squadId));
    }),
  );

  socket.on('disconnect', () => {
    const squadId = presence.leaveSquad(socket.id);
    if (squadId) emitToSquad(squadId, 'squad:presence', presence.squadPresence(squadId));
  });
}
