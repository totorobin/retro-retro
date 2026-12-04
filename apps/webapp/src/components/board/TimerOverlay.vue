<script setup lang="ts">
import { computed } from 'vue';
import { getSocket } from '../../services/socket';
import { useBoardStore } from '../../stores/board';
import { useTimerStore } from '../../stores/timer';

/** Décompte affiché en haut au centre ; contrôles réservés au propriétaire (tâche 0013). */
const boardStore = useBoardStore();
const timer = useTimerStore();

const status = computed(() => (timer.isExpired ? 'expired' : timer.isPaused ? 'paused' : 'running'));

const display = computed(() => {
  const total = Math.ceil(timer.remaining / 1000);
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${mm}:${ss}`;
});

function send(event: 'timer:pause' | 'timer:resume' | 'timer:stop') {
  if (boardStore.board) getSocket().emit(event, { boardId: boardStore.board.id });
}
</script>

<template>
  <div v-if="timer.isActive" class="timer-overlay" data-testid="timer-overlay" :data-status="status" role="timer">
    <span class="timer-overlay__display" data-testid="timer-display">{{ display }}</span>
    <div v-if="boardStore.isOwner" class="timer-overlay__controls">
      <button v-if="timer.isRunning" type="button" data-testid="timer-pause" @click="send('timer:pause')">Pause</button>
      <button v-else-if="timer.isPaused" type="button" data-testid="timer-resume" @click="send('timer:resume')">Reprendre</button>
      <button type="button" data-testid="timer-stop" @click="send('timer:stop')">Arrêter</button>
    </div>
  </div>
</template>

<style scoped>
.timer-overlay {
  position: absolute;
  top: var(--space-4);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  box-shadow: var(--shadow-md);
  z-index: 15;
}
.timer-overlay__display {
  font-size: 1.5rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.timer-overlay[data-status='expired'] {
  background: var(--color-warning);
  color: var(--color-on-primary);
  animation: timer-blink 1s steps(2, start) infinite;
}
.timer-overlay__controls {
  display: flex;
  gap: var(--space-2);
}
.timer-overlay__controls button {
  font: inherit;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-text);
  cursor: pointer;
}
@keyframes timer-blink {
  to {
    opacity: 0.4;
  }
}
</style>
