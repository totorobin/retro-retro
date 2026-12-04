import type { TimerState } from './models';

/** Calcule le temps restant (ms, borné à 0) d'un timer à l'instant `now` (epoch ms). */
export function computeTimerRemaining(timer: TimerState, now: number): number {
  if (timer.status === 'paused') return Math.max(0, timer.remaining);
  return Math.max(0, timer.remaining - (now - timer.startedAt));
}

/** Transition "pause" : fige le temps restant à l'instant `now`. */
export function pauseTimer(timer: TimerState, now: number): TimerState {
  if (timer.status === 'paused') return timer;
  return { ...timer, status: 'paused', remaining: computeTimerRemaining(timer, now), startedAt: now };
}

/** Transition "reprise" : relance le décompte à partir du temps restant figé. */
export function resumeTimer(timer: TimerState, now: number): TimerState {
  if (timer.status === 'running') return timer;
  return { ...timer, status: 'running', startedAt: now };
}

/** Crée un timer démarré à `now` pour `duration` ms. */
export function startTimer(duration: number, now: number): TimerState {
  return { status: 'running', duration, remaining: duration, startedAt: now };
}
