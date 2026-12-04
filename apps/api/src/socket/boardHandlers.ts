import { assertBoardAccess } from '../services/boardService';
import { presence } from '../services/presenceService';
import { releaseLocksOf } from '../services/lockService';
import { getBoardTimer } from '../services/timerService';
import { emitToBoard, emitToSquad, boardRoom } from './broadcast';
import { safeHandler } from './safeHandler';
import { toObjectId } from '../utils/ids';
import type { AppSocket } from './types';

/** Quitte le board courant : notifie les autres, libère les verrous et met à jour la présence squad. */
export async function leaveCurrentBoard(socket: AppSocket): Promise<void> {
  const current = presence.boardOf(socket.id);
  const left = presence.leaveBoard(socket.id);
  if (!current || !left) return;
  await socket.leave(boardRoom(left.boardId));
  if (!left.userStillConnected) {
    emitToBoard(left.boardId, 'board:userLeft', { boardId: left.boardId, userId: left.userId });
    await releaseLocksOf(left.boardId, left.userId);
  }
  emitToSquad(current.squadId, 'squad:presence', presence.squadPresence(current.squadId));
}

export function registerBoardHandlers(socket: AppSocket): void {
  const user = socket.data.user;

  socket.on(
    'board:join',
    safeHandler(socket, async ({ boardId }: { boardId: string }) => {
      const board = await assertBoardAccess(toObjectId(boardId, 'boardId'), user.id);
      await leaveCurrentBoard(socket);
      await socket.join(boardRoom(board.id));
      const participants = presence.joinBoard(socket.id, board.id, board.squadId, user);
      socket.emit('board:participants', { boardId: board.id, participants });
      socket.to(boardRoom(board.id)).emit('board:userJoined', { boardId: board.id, user });
      socket.emit('timer:state', { boardId: board.id, timer: getBoardTimer(board.id) });
      emitToSquad(board.squadId, 'squad:presence', presence.squadPresence(board.squadId));
    }),
  );

  socket.on('board:leave', () => {
    void leaveCurrentBoard(socket);
  });

  socket.on('cursor:move', ({ boardId, x, y }) => {
    const current = presence.boardOf(socket.id);
    if (!current || current.boardId !== boardId) return;
    socket.to(boardRoom(boardId)).emit('cursor:update', {
      boardId,
      userId: user.id,
      userName: `${user.firstName} ${user.lastName}`.trim(),
      x,
      y,
    });
  });

  socket.on('disconnect', () => {
    void leaveCurrentBoard(socket);
  });
}
