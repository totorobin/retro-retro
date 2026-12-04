import { acquireLock, releaseLock } from '../services/lockService';
import { deleteElement, revealAllPostits, toggleReaction, updateElement } from '../services/elementService';
import { emitToBoard } from './broadcast';
import { safeHandler } from './safeHandler';
import { toObjectId } from '../utils/ids';
import type { AppSocket } from './types';
import type { ElementPatch } from '@retro/shared-types';

interface ElementRef {
  boardId: string;
  elementId: string;
}

/** Événements d'édition d'éléments (LWW, verrous, réactions, suppression, dévoilement). */
export function registerElementHandlers(socket: AppSocket): void {
  const user = socket.data.user;

  socket.on(
    'element:update',
    safeHandler(socket, async ({ elementId, changes }: ElementRef & { changes: ElementPatch }) => {
      const element = await updateElement(elementId, user.id, changes as Record<string, unknown>);
      emitToBoard(element.boardId, 'element:update', { elementId: element.id, changes: element });
    }),
  );

  socket.on(
    'element:lock',
    safeHandler(socket, async ({ boardId, elementId }: ElementRef) => {
      const locked = await acquireLock(boardId, elementId, user.id);
      if (!locked) socket.emit('error:action', { message: 'Post-it verrouillé par un autre participant' });
    }),
  );

  socket.on(
    'element:unlock',
    safeHandler(socket, async ({ boardId, elementId }: ElementRef) => {
      await releaseLock(boardId, elementId, user.id);
    }),
  );

  socket.on(
    'element:react',
    safeHandler(socket, async ({ boardId, elementId, emoji }: ElementRef & { emoji: string }) => {
      const reactions = await toggleReaction(elementId, user.id, emoji);
      emitToBoard(boardId, 'element:reactions', { elementId, reactions });
    }),
  );

  socket.on(
    'element:delete',
    safeHandler(socket, async ({ elementId }: ElementRef) => {
      const boardId = await deleteElement(elementId, user.id);
      emitToBoard(boardId, 'element:delete', { elementId });
    }),
  );

  socket.on(
    'postits:revealAll',
    safeHandler(socket, async ({ boardId }: { boardId: string }) => {
      await revealAllPostits(toObjectId(boardId, 'boardId'), user.id);
      emitToBoard(boardId, 'postits:revealed', { userId: user.id });
    }),
  );
}
