import { describe, expect, it } from 'vitest';
import { computeTimerRemaining, pauseTimer, resumeTimer, startTimer } from '@retro/shared-types';

describe('timer (logique partagée)', () => {
  it('décompte le temps restant à partir de l\'instant de démarrage', () => {
    const timer = startTimer(60_000, 1_000);
    expect(computeTimerRemaining(timer, 1_000)).toBe(60_000);
    expect(computeTimerRemaining(timer, 11_000)).toBe(50_000);
  });

  it('borne le temps restant à zéro une fois expiré', () => {
    const timer = startTimer(5_000, 0);
    expect(computeTimerRemaining(timer, 99_000)).toBe(0);
  });

  it('fige le temps restant en pause puis le reprend à la reprise', () => {
    const running = startTimer(60_000, 0);
    const paused = pauseTimer(running, 20_000);
    expect(paused.status).toBe('paused');
    expect(computeTimerRemaining(paused, 50_000)).toBe(40_000);

    const resumed = resumeTimer(paused, 100_000);
    expect(computeTimerRemaining(resumed, 110_000)).toBe(30_000);
  });
});
