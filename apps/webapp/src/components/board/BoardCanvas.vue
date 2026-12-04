<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { ElementPatch } from '@retro/shared-types';
import { api } from '../../api';
import { getSocket } from '../../services/socket';
import { useLaserDrawing } from '../../composables/useLaserDrawing';
import { geometryOf, useShapeDraft } from '../../composables/useShapeDraft';
import { usePolygonDraft } from '../../composables/usePolygonDraft';
import { useShapePersistence } from '../../composables/useShapePersistence';
import { usePostitActions } from '../../composables/usePostitActions';
import { useCursorBroadcast } from '../../composables/useCursorBroadcast';
import { MAX_SCALE, MIN_SCALE, useBoardStore } from '../../stores/board';
import BoardElements from './BoardElements.vue';
import RemoteCursors from './RemoteCursors.vue';
import LaserLayer from './LaserLayer.vue';
import PolygonDraftLayer from './PolygonDraftLayer.vue';
import PostitNodes from './PostitNodes.vue';
import { laserStrokes } from '../../composables/laserStrokes';
import { useAuthStore } from '../../stores/auth';
import { usePresenceStore } from '../../stores/presence';

/**
 * Canevas infini du board (ADR-0017 : Konva via vue-konva).
 * - molette : zoom centré sur le curseur (pas de 5 %, limites 0.1x – 5x) ;
 * - clic droit ou molette maintenu + glisser : déplacement (pan) ;
 * - outil rectangle (mode Création) : dessin par glisser-déposer, annulé sous 10 px.
 */
const WHEEL_FACTOR = 1.05;
const MIN_DRAW_SIZE_PX = 10;
const boardStore = useBoardStore();
const presence = usePresenceStore();
const auth = useAuthStore();
const laser = useLaserDrawing(
  () => boardStore.board?.id ?? null,
  () => auth.currentUser?.id ?? null,
);
const broadcastCursor = useCursorBroadcast(() => boardStore.board?.id ?? null);
const persistence = useShapePersistence();
const postits = usePostitActions();
const shapes = useShapeDraft(() => boardStore.viewport.scale, persistence.rectangleOrCircle);
const polygon = usePolygonDraft(() => boardStore.viewport.scale, persistence.polygon);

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
  onMouseup,
  onMouseleave: onMouseup,
  onDblclick: onDoubleClick,
}));

/** Post-its verrouillés et post-its dont le texte n'est pas lisible par l'utilisateur courant. */
const lockedCount = computed(() => boardStore.elementList.filter((el) => el.type === 'POSTIT' && el.lockedBy).length);
const hiddenTextCount = computed(
  () =>
    boardStore.elementList.filter(
      (el) => el.type === 'POSTIT' && !el.isTextVisible && el.ownerId !== auth.currentUser?.id,
    ).length,
);

const draftConfig = computed(() => {
  const d = shapes.draft.value;
  if (!d) return null;
  const g = geometryOf(d);
  return { x: g.x, y: g.y, width: g.width, height: g.height, stroke: '#4169e1', dash: [6, 4], strokeWidth: 1.5, listening: false };
});

const draftEllipseConfig = computed(() => {
  const d = shapes.draft.value;
  if (!d || d.kind !== 'circle') return null;
  const g = geometryOf(d);
  return { x: g.x, y: g.y, radiusX: g.radiusX, radiusY: g.radiusY, stroke: '#4169e1', dash: [6, 4], strokeWidth: 1.5, listening: false };
});

/** Couleur de fond lue depuis le thème (ADR-0006 : aucune couleur codée en dur). */
const backgroundColor = computed(() => {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--color-canvas-bg').trim();
  return value || '#f4f2ec';
});

function onResize(): void {
  width.value = window.innerWidth;
  height.value = window.innerHeight;
}

/** Position d'un pointeur exprimée dans le repère du canevas (indépendante du zoom). */
function canvasPoint(event: KonvaEventObject<MouseEvent | WheelEvent>) {
  const pointer = event.target.getStage()?.getPointerPosition();
  if (!pointer) return null;
  const { x, y, scale } = boardStore.viewport;
  return { x: (pointer.x - x) / scale, y: (pointer.y - y) / scale, screen: pointer };
}

function onWheel(event: KonvaEventObject<WheelEvent>): void {
  event.evt.preventDefault();
  const point = canvasPoint(event);
  if (!point) return;
  const factor = event.evt.deltaY < 0 ? WHEEL_FACTOR : 1 / WHEEL_FACTOR;
  const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, boardStore.viewport.scale * factor));
  // Le point du canevas sous le curseur doit rester sous le curseur après le zoom.
  boardStore.setViewport({
    scale: nextScale,
    x: point.screen.x - point.x * nextScale,
    y: point.screen.y - point.y * nextScale,
  });
}

function onMousedown(event: KonvaEventObject<MouseEvent>): void {
  if (event.evt.button === 0 && boardStore.tool === 'laser' && boardStore.mode === 'presentation') {
    const point = canvasPoint(event);
    if (point) laser.start(point);
    return;
  }
  if (event.evt.button === 0 && boardStore.tool === 'postit' && boardStore.mode === 'presentation') {
    const point = canvasPoint(event);
    if (point) void postits.create(point);
    return;
  }
  if (event.evt.button === 0 && boardStore.tool === 'polygon' && boardStore.mode === 'creation') {
    const point = canvasPoint(event);
    if (point) polygon.addPoint(point);
    return;
  }
  const shapeKind = boardStore.tool === 'rectangle' || boardStore.tool === 'circle' ? boardStore.tool : null;
  if (event.evt.button === 0 && shapeKind && boardStore.mode === 'creation') {
    const point = canvasPoint(event);
    if (point) shapes.start(point, shapeKind);
    return;
  }
  if (event.evt.button === 0 && event.target === event.target.getStage()) {
    boardStore.select(null);
  }
  if (event.evt.button !== 1 && event.evt.button !== 2) return;
  const pointer = event.target.getStage()?.getPointerPosition();
  if (!pointer) return;
  panning.value = true;
  lastPointer = pointer;
}

function onMousemove(event: KonvaEventObject<MouseEvent>): void {
  const point = canvasPoint(event);
  if (!point) return;
  if (laser.isDrawing()) {
    laser.move(point);
    return;
  }
  broadcastCursor(point);
  if (shapes.draft.value) {
    shapes.move(point, event.evt.shiftKey);
    return;
  }
  polygon.moveCursor(point);
  if (!panning.value) return;
  const { x, y } = boardStore.viewport;
  boardStore.setViewport({ x: x + point.screen.x - lastPointer.x, y: y + point.screen.y - lastPointer.y });
  lastPointer = point.screen;
}

function onMouseup(): void {
  laser.stop();
  panning.value = false;
  void shapes.finish();
}

/** Modification d'un élément : application locale immédiate puis diffusion (LWW). */
function updateElement(id: string, changes: ElementPatch): void {
  if (!boardStore.board) return;
  boardStore.patchElement(id, changes);
  getSocket().emit('element:update', { boardId: boardStore.board.id, elementId: id, changes });
}

function onDoubleClick(): void {
  if (polygon.isDrawing()) polygon.close();
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape') return;
  shapes.cancel();
  polygon.cancel();
  boardStore.select(null);
  boardStore.setTool('select');
}

onMounted(() => {
  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onKeydown);
  // Vue par défaut centrée sur l'origine du canevas (tâche 0008).
  boardStore.setViewport({ x: width.value / 2, y: height.value / 2, scale: 1 });
});

onUnmounted(() => {
  window.removeEventListener('resize', onResize);
  window.removeEventListener('keydown', onKeydown);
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
    :data-cursor-count="Object.keys(presence.cursors).length"
    :data-selected-id="boardStore.selectedId ?? ''"
    :data-laser-count="laserStrokes.length"
    :data-locked-count="lockedCount"
    :data-hidden-text-count="hiddenTextCount"
    :data-highlighted-user="presence.highlightedUserId ?? ''"
    @contextmenu.prevent
  >
    <v-stage :config="stageConfig">
      <v-layer>
        <v-rect :config="{ name: 'background', x: -100000, y: -100000, width: 200000, height: 200000, fill: backgroundColor }" />
      </v-layer>
      <BoardElements
        @select="(id: string) => boardStore.select(id)"
        @update="updateElement"
      />
      <PostitNodes
        @select="(id: string) => boardStore.select(id)"
        @update="updateElement"
        @lock="postits.lock"
        @unlock="postits.unlock"
      />
      <LaserLayer />
      <RemoteCursors />
      <PolygonDraftLayer
        v-if="polygon.isDrawing()"
        :vertices="polygon.vertices.value"
        :cursor="polygon.cursor.value"
      />
      <v-layer v-if="draftConfig">
        <v-rect v-if="shapes.draft.value?.kind === 'rectangle'" :config="draftConfig" />
        <v-ellipse v-if="draftEllipseConfig" :config="draftEllipseConfig" />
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
