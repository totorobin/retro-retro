<script setup lang="ts">
import { getSocket } from '../../services/socket';
import { useBoardStore } from '../../stores/board';

/** Bouton "Tout dévoiler" : visible uniquement en mode Présentation (tâche 0007). */
const boardStore = useBoardStore();

function revealAll() {
  if (!boardStore.board) return;
  getSocket().emit('postits:revealAll', { boardId: boardStore.board.id });
}
</script>

<template>
  <button
    v-if="boardStore.mode === 'presentation'"
    type="button"
    class="reveal-switch"
    data-testid="reveal-all-switch"
    @click="revealAll"
  >
    Tout dévoiler
  </button>
</template>

<style scoped>
.reveal-switch {
  position: absolute;
  bottom: var(--space-4);
  left: 50%;
  transform: translateX(-50%);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  z-index: 10;
}
</style>
