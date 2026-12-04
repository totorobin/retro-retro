import { api } from '../api';

/** Délai d'inactivité avant d'enregistrer la miniature (tâche 0020). */
export const THUMBNAIL_IDLE_MS = 10_000;

/**
 * Miniature du board : capture du canevas (`capture`) après 10 s d'inactivité, et à la sortie du board.
 * La capture renvoie une data URL PNG, envoyée à POST /api/boards/:id/thumbnail (ADR-0013).
 */
export function useThumbnail(boardId: () => string | null, capture: () => string | null) {
  let timer: ReturnType<typeof setTimeout> | null = null;

  async function save(): Promise<void> {
    const id = boardId();
    const dataUrl = capture();
    if (!id || !dataUrl) return;
    await api.uploadThumbnail(id, dataUrl);
  }

  return {
    /** Replanifie l'enregistrement : chaque modification repousse la capture de 10 s. */
    scheduleCapture(): void {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        void save();
      }, THUMBNAIL_IDLE_MS);
    },
    /** Enregistre immédiatement (sortie du board) et annule la capture en attente. */
    flush(): Promise<void> {
      if (timer) clearTimeout(timer);
      timer = null;
      return save();
    },
    dispose(): void {
      if (timer) clearTimeout(timer);
      timer = null;
    },
  };
}
