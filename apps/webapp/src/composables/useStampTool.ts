import { api } from '../api';
import { useBoardStore } from '../stores/board';

/** Pose une pastille (avatar, smiley ou symbole) au clic ; le serveur persiste et diffuse (tâche 0021). */
export function useStampTool() {
  const boardStore = useBoardStore();

  return async function placeStamp(point: { x: number; y: number }): Promise<void> {
    const stamp = boardStore.stamp;
    if (!boardStore.board || !stamp) return;
    const created = await api.createElement(boardStore.board.id, {
      type: 'STAMP',
      stampType: stamp.stampType,
      value: stamp.value,
      size: stamp.stampType === 'avatar' ? 40 : 36,
      x: point.x - 20,
      y: point.y - 20,
    });
    boardStore.upsertElement(created);
    boardStore.setTool('select');
  };
}
