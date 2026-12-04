import { api } from '../api';
import { useBoardStore } from '../stores/board';
import { textEdit } from './useTextEditing';

/** Outil texte : un clic crée un bloc vide et ouvre immédiatement son édition (tâche 0019). */
export function useTextTool() {
  const boardStore = useBoardStore();

  return async function createText(point: { x: number; y: number }): Promise<void> {
    if (!boardStore.board) return;
    const created = await api.createElement(boardStore.board.id, { type: 'TEXT', x: point.x, y: point.y, content: '', width: 240, fontSize: 18 });
    boardStore.upsertElement(created);
    boardStore.select(created.id);
    boardStore.setTool('select');
    openEditor(created.id);
  };
}

/** Ouvre l'édition inline d'un bloc existant (double-clic ou après création). */
export function openEditor(id: string): void {
  const boardStore = useBoardStore();
  const el = boardStore.elements[id];
  if (!el || el.type !== 'TEXT') return;
  textEdit.value = { id, x: el.x, y: el.y, width: el.width, fontSize: el.fontSize, fontColor: el.fontColor, initial: el.content };
}
