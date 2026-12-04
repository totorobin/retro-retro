import { getSocket } from '../services/socket';

const CURSOR_INTERVAL_MS = 33;

/** Diffuse la position du curseur (repère du canevas) à ~30 images par seconde (ADR-0015). */
export function useCursorBroadcast(boardId: () => string | null) {
  let lastSentAt = 0;

  return (point: { x: number; y: number }): void => {
    const board = boardId();
    const now = performance.now();
    if (!board || now - lastSentAt < CURSOR_INTERVAL_MS) return;
    lastSentAt = now;
    getSocket().emit('cursor:move', { boardId: board, x: point.x, y: point.y });
  };
}
