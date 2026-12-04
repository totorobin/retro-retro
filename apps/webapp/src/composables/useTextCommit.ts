import { getSocket } from '../services/socket';
import { useBoardStore } from '../stores/board';
import { textEdit } from './useTextEditing';

/** Valide ou annule l'édition d'un bloc de texte : mise à jour LWW, suppression si vide et créé à l'instant. */
export function useTextCommit() {
  const boardStore = useBoardStore();

  function commit(content: string): void {
    const edit = textEdit.value;
    textEdit.value = null;
    if (!edit || !boardStore.board) return;
    const trimmed = content.trim();
    if (!trimmed && !edit.initial) {
      getSocket().emit('element:delete', { boardId: boardStore.board.id, elementId: edit.id });
      boardStore.removeElement(edit.id);
      return;
    }
    if (content === edit.initial) return;
    boardStore.patchElement(edit.id, { content } as never);
    getSocket().emit('element:update', { boardId: boardStore.board.id, elementId: edit.id, changes: { content } as never });
  }

  return { commit, cancel: () => (textEdit.value = null) };
}

