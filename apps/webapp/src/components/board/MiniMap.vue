<script setup lang="ts">
import { computed } from 'vue';
import { elementBox, unionBox } from '../../composables/minimap';
import { useBoardStore } from '../../stores/board';

/**
 * Mini-map en bas à droite (tâche 0018) : vue réduite de tout le board (second stage Konva 200 × 150),
 * rectangle du viewport courant, clic = déplacement de la vue principale vers ce point.
 */
const WIDTH = 200;
const HEIGHT = 150;
const PADDING = 40;
const boardStore = useBoardStore();

const world = computed(() => {
  const boxes = boardStore.elementList.map(elementBox);
  const box = unionBox(boxes);
  const view = boardStore.viewportRect;
  const left = Math.min(box.left, view.x) - PADDING;
  const top = Math.min(box.top, view.y) - PADDING;
  const right = Math.max(box.right, view.x + view.width) + PADDING;
  const bottom = Math.max(box.bottom, view.y + view.height) + PADDING;
  return { left, top, width: right - left, height: bottom - top };
});

const ratio = computed(() => Math.min(WIDTH / world.value.width, HEIGHT / world.value.height));

const rects = computed(() =>
  boardStore.elementList.map((el) => {
    const box = elementBox(el);
    return {
      id: el.id,
      x: (box.left - world.value.left) * ratio.value,
      y: (box.top - world.value.top) * ratio.value,
      width: Math.max(2, (box.right - box.left) * ratio.value),
      height: Math.max(2, (box.bottom - box.top) * ratio.value),
    };
  }),
);

const viewRect = computed(() => {
  const v = boardStore.viewportRect;
  return {
    x: (v.x - world.value.left) * ratio.value,
    y: (v.y - world.value.top) * ratio.value,
    width: v.width * ratio.value,
    height: v.height * ratio.value,
  };
});

/** Clic sur la mini-map : la vue principale se centre sur le point cliqué (transformation inverse). */
function onClick(event: { target: { getStage(): { getPointerPosition(): { x: number; y: number } | null } | null } }) {
  const pointer = event.target.getStage()?.getPointerPosition();
  if (!pointer) return;
  const target = { x: world.value.left + pointer.x / ratio.value, y: world.value.top + pointer.y / ratio.value };
  const { scale } = boardStore.viewport;
  boardStore.setViewport({
    x: window.innerWidth / 2 - target.x * scale,
    y: window.innerHeight / 2 - target.y * scale,
  });
}

const stageConfig = { width: WIDTH, height: HEIGHT, onClick };
</script>

<template>
  <div class="minimap" data-testid="minimap">
    <v-stage :config="stageConfig">
      <v-layer>
        <v-rect :config="{ x: 0, y: 0, width: WIDTH, height: HEIGHT, fill: 'rgba(0,0,0,0.04)' }" />
        <v-rect
          v-for="r in rects"
          :key="r.id"
          :config="{ x: r.x, y: r.y, width: r.width, height: r.height, fill: 'rgba(65,105,225,0.45)', listening: false }"
        />
        <v-rect
          :config="{ x: viewRect.x, y: viewRect.y, width: viewRect.width, height: viewRect.height, stroke: '#4169e1', strokeWidth: 2, listening: false }"
        />
      </v-layer>
    </v-stage>
  </div>
</template>

<style scoped>
.minimap {
  position: absolute;
  right: var(--space-4);
  bottom: var(--space-4);
  width: 200px;
  height: 150px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  z-index: 10;
}
</style>
