import type { TimerState } from '@retro/shared-types';
import { pauseTimer, resumeTimer, startTimer } from '@retro/shared-types';

/** Timer par board, en mémoire (état éphémère, non persisté). */
const timers = new Map<string, TimerState>();

export const MAX_TIMER_MS = 24 * 60 * 60 * 1000;

export const getBoardTimer = (boardId: string): TimerState | null => timers.get(boardId) ?? null;

export function startBoardTimer(boardId: string, duration: number, now = Date.now()): TimerState {
  if (!Number.isFinite(duration) || duration <= 0 || duration > MAX_TIMER_MS) {
    throw Object.assign(new Error('Durée de timer invalide'), { status: 400 });
  }
  const timer = startTimer(duration, now);
  timers.set(boardId, timer);
  return timer;
}

/** Applique une transition (pause/reprise) si un timer est actif ; renvoie `null` sinon. */
export function transitionBoardTimer(
  boardId: string,
  action: 'pause' | 'resume',
  now = Date.now(),
): TimerState | null {
  const current = timers.get(boardId);
  if (!current) return null;
  const next = action === 'pause' ? pauseTimer(current, now) : resumeTimer(current, now);
  timers.set(boardId, next);
  return next;
}

export function stopBoardTimer(boardId: string): void {
  timers.delete(boardId);
}
