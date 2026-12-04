<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import type { KonvaEventObject } from 'konva/lib/Node';
import { MAX_SCALE, MIN_SCALE, useBoardStore } from '../../stores/board';

/**
 * Canevas infini du board (ADR-0017 : Konva via vue-konva).
 * - molette : zoom centré sur le curseur (pas de 5 %, limites 0.1x – 5x) ;
 * - clic droit ou molette maintenu + glisser : déplacement (pan).
 * Le viewport est stocké dans useBoardStore.
 */
const WHEEL_FACTOR = 1.05;
const boardStore = useBoardStore();

const width = ref(window.innerWidth);
const height = ref(window.innerHeight);
const panning = ref(false);
let lastPointer = { x: 0, y: 0 };

const stageConfig = computed(() => ({
  width: width.value,
  height: height.value,
  x: boardStore.viewport.x,
  y: boardStore.viewport.y,
  scaleX: boardStore.viewport.scale,
  scaleY: boardStore.viewport.scale,
  onWheel,
  onMousedown,
  onMousemove,
  onMouseup: stopPanning,
  onMouseleave: stopPanning,
}));

/** Couleur de fond lue depuis le thème (ADR-0006 : aucune couleur codée en dur). */
const backgroundColor = computed(() => {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--color-canvas-bg').trim();
  return value || '#f4f2ec';
});

function onResize(): void {
  width.value = window.innerWidth;
  height.value = window.innerHeight;
}

function onWheel(event: KonvaEventObject<WheelEvent>): void {
  event.evt.preventDefault();
  const pointer = event.target.getStage()?.getPointerPosition();
  if (!pointer) return;
  const { x, y, scale } = boardStore.viewport;
  const factor = event.evt.deltaY < 0 ? WHEEL_FACTOR : 1 / WHEEL_FACTOR;
  const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale * factor));
  // Point du canevas sous le curseur : il doit rester sous le curseur après le zoom.
  const anchor = { x: (pointer.x - x) / scale, y: (pointer.y - y) / scale };
  boardStore.setViewport({
    scale: nextScale,
    x: pointer.x - anchor.x * nextScale,
    y: pointer.y - anchor.y * nextScale,
  });
}

function onMousedown(event: KonvaEventObject<MouseEvent>): void {
  if (event.evt.button !== 1 && event.evt.button !== 2) return;
  const pointer = event.target.getStage()?.getPointerPosition();
  if (!pointer) return;
  panning.value = true;
  lastPointer = pointer;
}

function onMousemove(event: KonvaEventObject<MouseEvent>): void {
  if (!panning.value) return;
  const pointer = event.target.getStage()?.getPointerPosition();
  if (!pointer) return;
  const { x, y } = boardStore.viewport;
  boardStore.setViewport({ x: x + pointer.x - lastPointer.x, y: y + pointer.y - lastPointer.y });
  lastPointer = pointer;
}

function stopPanning(): void {
  panning.value = false;
}

onMounted(() => {
  window.addEventListener('resize', onResize);
  // Vue par défaut centrée sur l'origine du canevas (tâche 0008).
  boardStore.setViewport({ x: width.value / 2, y: height.value / 2, scale: 1 });
});

onUnmounted(() => {
  window.removeEventListener('resize', onResize);
});
</script>

<template>
  <div
    class="board-canvas"
    data-testid="board-canvas"
    :data-scale="boardStore.viewport.scale"
    :data-x="boardStore.viewport.x"
    :data-y="boardStore.viewport.y"
    :data-element-count="boardStore.elementList.length"
    data-cursor-count="0"
    data-laser-count="0"
    :data-selected-id="boardStore.selectedId ?? ''"
    data-highlighted-user=""
    @contextmenu.prevent
  >
    <v-stage :config="stageConfig">
      <v-layer>
        <v-rect :config="{ x: -100000, y: -100000, width: 200000, height: 200000, fill: backgroundColor }" />
      </v-layer>
    </v-stage>
  </div>
</template>

<style scoped>
.board-canvas {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: var(--color-canvas-bg);
}
</style>
