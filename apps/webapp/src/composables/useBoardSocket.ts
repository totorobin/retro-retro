import { onMounted, onUnmounted } from 'vue';
import type { BoardMode } from '@retro/shared-types';
import { getSocket } from '../services/socket';
import { useBoardStore } from '../stores/board';

/**
 * Écoute les événements temps réel du board et les répercute dans les stores.
 * Chaque tâche ajoute ici ses listeners (mode, éléments, présence, timer…).
 */
export function useBoardSocket(boardId: () => string) {
  const boardStore = useBoardStore();

  const onModeChanged = (payload: { boardId: string; mode: BoardMode }) => {
    if (payload.boardId === boardId()) boardStore.setMode(payload.mode);
  };

  onMounted(() => {
    getSocket().on('board:modeChanged', onModeChanged);
  });

  onUnmounted(() => {
    getSocket().off('board:modeChanged', onModeChanged);
  });
}
