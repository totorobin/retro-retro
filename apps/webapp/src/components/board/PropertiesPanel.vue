<script setup lang="ts">
import { computed } from 'vue';
import type { ShapeElement } from '@retro/shared-types';
import { getSocket } from '../../services/socket';
import { useBoardStore } from '../../stores/board';

/** Panneau de propriétés de la forme sélectionnée : modifications immédiates (LWW, ADR-0012). */
const boardStore = useBoardStore();

const selected = computed<ShapeElement | null>(() => {
  const el = boardStore.selectedId ? boardStore.elements[boardStore.selectedId] : undefined;
  return el?.type === 'SHAPE' ? el : null;
});

function update(changes: Partial<ShapeElement>) {
  const element = selected.value;
  if (!element || !boardStore.board) return;
  boardStore.patchElement(element.id, changes);
  getSocket().emit('element:update', { boardId: boardStore.board.id, elementId: element.id, changes });
}

const onFillColor = (event: Event) => update({ fillColor: (event.target as HTMLInputElement).value });
const onOpacity = (event: Event) => update({ fillOpacity: Number((event.target as HTMLInputElement).value) / 100 });
const onPostitColor = (event: Event) => update({ postitDefaultColor: (event.target as HTMLInputElement).value });
const onStrokeWidth = (event: Event) => update({ strokeWidth: Number((event.target as HTMLInputElement).value) });
</script>

<template>
  <aside
    v-if="selected && boardStore.mode === 'creation'"
    class="properties"
    data-testid="properties-panel"
    :data-element-type="selected.shapeType"
  >
    <label>
      Couleur de fond
      <input data-testid="prop-fill-color" type="color" :value="selected.fillColor" @change="onFillColor" />
    </label>
    <label>
      Opacité (%)
      <input
        data-testid="prop-fill-opacity"
        type="range"
        min="0"
        max="100"
        :value="Math.round(selected.fillOpacity * 100)"
        @change="onOpacity"
      />
    </label>
    <label>
      Épaisseur de bordure
      <input data-testid="prop-stroke-width" type="number" min="0" max="20" :value="selected.strokeWidth" @change="onStrokeWidth" />
    </label>
    <label>
      Couleur par défaut des post-its
      <input data-testid="prop-postit-default-color" type="color" :value="selected.postitDefaultColor || '#fff59d'" @change="onPostitColor" />
    </label>
  </aside>
</template>

<style scoped>
.properties {
  position: absolute;
  right: var(--space-4);
  bottom: var(--space-4);
  display: grid;
  gap: var(--space-2);
  padding: var(--space-3);
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  z-index: 10;
  font-size: 0.9rem;
}
.properties label {
  display: grid;
  gap: var(--space-1);
}
</style>
