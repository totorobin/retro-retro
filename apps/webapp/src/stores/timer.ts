import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { computeTimerRemaining, type TimerState } from '@retro/shared-types';

/** Timer du board : état reçu du serveur + décompte local (évite la dérive réseau). */
export const useTimerStore = defineStore('timer', () => {
  const timer = ref<TimerState | null>(null);
  const now = ref(Date.now());
  let ticker: ReturnType<typeof setInterval> | null = null;

  const isActive = computed(() => timer.value !== null);
  const isRunning = computed(() => timer.value?.status === 'running');
  const isPaused = computed(() => timer.value?.status === 'paused');
  const remaining = computed(() => (timer.value ? computeTimerRemaining(timer.value, now.value) : 0));
  const isExpired = computed(() => isActive.value && remaining.value === 0);

  function startTicker(): void {
    if (ticker) return;
    ticker = setInterval(() => {
      now.value = Date.now();
    }, 250);
  }

  function stopTicker(): void {
    if (ticker) clearInterval(ticker);
    ticker = null;
  }

  function handleState(state: TimerState | null): void {
    timer.value = state;
    now.value = Date.now();
    if (state) startTicker();
    else stopTicker();
  }

  function dispose(): void {
    stopTicker();
    timer.value = null;
  }

  return { timer, remaining, isActive, isRunning, isPaused, isExpired, handleState, dispose };
});
