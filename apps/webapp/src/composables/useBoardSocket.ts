import { onMounted, onUnmounted } from 'vue';
import type { BoardElement, BoardMode, ElementPatch } from '@retro/shared-types';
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

  const onElementCreate = (element: BoardElement) => {
    if (element.boardId === boardId()) boardStore.upsertElement(element);
  };
  const onElementUpdate = (payload: { elementId: string; changes: ElementPatch }) => {
    boardStore.patchElement(payload.elementId, payload.changes);
  };
  const onElementDelete = (payload: { elementId: string }) => {
    boardStore.removeElement(payload.elementId);
  };

  onMounted(() => {
    const socket = getSocket();
    socket.on('board:modeChanged', onModeChanged);
    socket.on('element:create', onElementCreate);
    socket.on('element:update', onElementUpdate);
    socket.on('element:delete', onElementDelete);
  });

  onUnmounted(() => {
    const socket = getSocket();
    socket.off('board:modeChanged', onModeChanged);
    socket.off('element:create', onElementCreate);
    socket.off('element:update', onElementUpdate);
    socket.off('element:delete', onElementDelete);
  });
}
