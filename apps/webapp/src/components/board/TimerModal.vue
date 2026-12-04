<script setup lang="ts">
import { ref } from 'vue';
import { UiButton, UiModal } from '@retro/ui';
import { getSocket } from '../../services/socket';
import { useBoardStore } from '../../stores/board';

/** Configuration du timer par le propriétaire : durées rapides ou saisie libre (tâche 0013). */
const emit = defineEmits<{ close: [] }>();
const boardStore = useBoardStore();
const minutes = ref(5);
const seconds = ref(0);
const error = ref('');
const PRESETS = [1, 3, 5, 10];

function start(durationMinutes: number, durationSeconds: number) {
  const duration = (durationMinutes * 60 + durationSeconds) * 1000;
  if (duration <= 0) {
    error.value = 'La durée doit être supérieure à zéro';
    return;
  }
  if (!boardStore.board) return;
  getSocket().emit('timer:start', { boardId: boardStore.board.id, duration });
  emit('close');
}
</script>

<template>
  <UiModal title="Créer un timer" @close="emit('close')">
    <div class="timer-modal" data-testid="timer-modal">
      <div class="timer-modal__presets">
        <button
          v-for="preset in PRESETS"
          :key="preset"
          type="button"
          class="timer-modal__preset"
          data-testid="timer-preset"
          :data-minutes="preset"
          @click="start(preset, 0)"
        >
          {{ preset }} min
        </button>
      </div>
      <form class="timer-modal__custom" @submit.prevent="start(minutes, seconds)">
        <label>
          Minutes
          <input v-model.number="minutes" data-testid="timer-minutes" type="number" min="0" max="1440" />
        </label>
        <label>
          Secondes
          <input v-model.number="seconds" data-testid="timer-seconds" type="number" min="0" max="59" />
        </label>
        <UiButton type="submit" data-testid="timer-start">Démarrer</UiButton>
      </form>
      <p v-if="error" role="alert" class="timer-modal__error">{{ error }}</p>
    </div>
  </UiModal>
</template>

<style scoped>
.timer-modal {
  display: grid;
  gap: var(--space-4);
}
.timer-modal__presets {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}
.timer-modal__preset {
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
  cursor: pointer;
}
.timer-modal__custom {
  display: flex;
  gap: var(--space-3);
  align-items: flex-end;
  flex-wrap: wrap;
}
.timer-modal__custom label {
  display: grid;
  gap: var(--space-1);
}
.timer-modal__custom input {
  width: 90px;
  font: inherit;
  padding: var(--space-2);
  background: var(--color-background);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}
.timer-modal__error {
  color: var(--color-error);
}
</style>
