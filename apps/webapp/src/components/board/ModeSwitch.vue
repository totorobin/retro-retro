<script setup lang="ts">
import { ref } from 'vue';
import { api } from '../../api';
import { useBoardStore } from '../../stores/board';

/** Switch Création / Présentation, visible uniquement pour le propriétaire (tâche 0007). */
const boardStore = useBoardStore();
const busy = ref(false);

async function toggle() {
  if (!boardStore.board || busy.value) return;
  const next = boardStore.mode === 'creation' ? 'presentation' : 'creation';
  busy.value = true;
  try {
    const board = await api.setMode(boardStore.board.id, next);
    boardStore.setMode(board.mode);
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <button
    type="button"
    class="mode-switch"
    data-testid="mode-switch"
    :data-mode="boardStore.mode"
    :disabled="busy"
    aria-label="Mode du board"
    @click="toggle"
  >
    <span :class="{ 'mode-switch__option--active': boardStore.mode === 'creation' }">Création</span>
    <span :class="{ 'mode-switch__option--active': boardStore.mode === 'presentation' }">Présentation</span>
  </button>
</template>

<style scoped>
.mode-switch {
  display: inline-flex;
  gap: var(--space-1);
  padding: var(--space-1);
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-text-muted);
  font: inherit;
  cursor: pointer;
}
.mode-switch span {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
}
.mode-switch__option--active {
  background: var(--color-primary);
  color: var(--color-on-primary);
}
</style>
