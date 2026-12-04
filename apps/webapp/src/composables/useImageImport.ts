import { api } from '../api';
import { useBoardStore } from '../stores/board';

/** Import d'une image : upload REST puis élément IMAGE placé au centre du viewport (tâche 0017). */
const IMAGE_WIDTH = 300;
const IMAGE_HEIGHT = 200;

export function useImageImport() {
  const boardStore = useBoardStore();

  return async function importImage(file: File): Promise<void> {
    if (!boardStore.board) return;
    const { url } = await api.uploadImage(file);
    const { x, y, scale } = boardStore.viewport;
    const centerX = (window.innerWidth / 2 - x) / scale;
    const centerY = (window.innerHeight / 2 - y) / scale;
    const created = await api.createElement(boardStore.board.id, {
      type: 'IMAGE',
      imageUrl: url,
      x: centerX - IMAGE_WIDTH / 2,
      y: centerY - IMAGE_HEIGHT / 2,
      width: IMAGE_WIDTH,
      height: IMAGE_HEIGHT,
    });
    boardStore.upsertElement(created);
    boardStore.select(created.id);
  };
}
