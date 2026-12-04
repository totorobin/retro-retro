import { getBoard } from '../services/boardService';
import { canChangeMode } from '../services/elementRules';
import { presence } from '../services/presenceService';
import { getBoardTimer, startBoardTimer, stopBoardTimer, transitionBoardTimer } from '../services/timerService';
import { emitToBoard, boardRoom } from './broadcast';
import { safeHandler } from './safeHandler';
import { forbidden } from '../utils/httpError';
import { toObjectId } from '../utils/ids';
import type { AppSocket } from './types';

async function assertOwner(boardId: string, userId: string): Promise<void> {
  const board = await getBoard(toObjectId(boardId, 'boardId'));
  const rule = canChangeMode(userId, board.ownerId);
  if (!rule.allowed) throw forbidden('Réservé au propriétaire du board');
}

/** Trait laser (non persisté) et minuteur (réservé au propriétaire). */
export function registerPresentationHandlers(socket: AppSocket): void {
  const user = socket.data.user;

  socket.on('laser:draw', ({ boardId, points }) => {
    if (presence.boardOf(socket.id)?.boardId !== boardId) return;
    socket.to(boardRoom(boardId)).emit('laser:draw', { boardId, userId: user.id, points });
  });

  socket.on(
    'laser:end',
    safeHandler(socket, ({ boardId }: { boardId: string }) => {
      emitToBoard(boardId, 'laser:end', { userId: user.id, timestamp: Date.now() });
    }),
  );

  socket.on(
    'timer:start',
    safeHandler(socket, async ({ boardId, duration }: { boardId: string; duration: number }) => {
      await assertOwner(boardId, user.id);
      const timer = startBoardTimer(boardId, duration);
      emitToBoard(boardId, 'timer:state', { boardId, timer });
    }),
  );

  for (const action of ['pause', 'resume'] as const) {
    socket.on(
      `timer:${action}`,
      safeHandler(socket, async ({ boardId }: { boardId: string }) => {
        await assertOwner(boardId, user.id);
        const timer = transitionBoardTimer(boardId, action);
        emitToBoard(boardId, 'timer:state', { boardId, timer: timer ?? getBoardTimer(boardId) });
      }),
    );
  }

  socket.on(
    'timer:stop',
    safeHandler(socket, async ({ boardId }: { boardId: string }) => {
      await assertOwner(boardId, user.id);
      stopBoardTimer(boardId);
      emitToBoard(boardId, 'timer:state', { boardId, timer: null });
    }),
  );
}
