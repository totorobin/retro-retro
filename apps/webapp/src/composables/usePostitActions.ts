import { api } from '../api';
import { getSocket } from '../services/socket';
import { useBoardStore } from '../stores/board';

/** Actions sur les post-its : création au clic et verrou temporaire pendant le déplacement (tâche 0016). */
export function usePostitActions() {
  const boardStore = useBoardStore();

  return {
    lock(id: string): void {
      if (boardStore.board) getSocket().emit('element:lock', { boardId: boardStore.board.id, elementId: id });
    },
    unlock(id: string): void {
      if (boardStore.board) getSocket().emit('element:unlock', { boardId: boardStore.board.id, elementId: id });
    },
    /** La couleur de la zone sous le post-it est appliquée par le serveur à la création. */
    async create(point: { x: number; y: number }): Promise<void> {
      if (!boardStore.board) return;
      const created = await api.createElement(boardStore.board.id, { type: 'POSTIT', x: point.x - 100, y: point.y - 100 });
      boardStore.upsertElement(created);
      boardStore.select(created.id);
      boardStore.setTool('select');
    },
  };
}
