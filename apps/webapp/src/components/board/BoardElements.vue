<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import type { BoardElement, ElementPatch, ShapeElement } from '@retro/shared-types';
import { useBoardStore } from '../../stores/board';
import { imageFor } from '../../composables/imageCache';
import type { ImageElement } from '@retro/shared-types';
import { usePresenceStore } from '../../stores/presence';

/** Rendu Konva des éléments (tâche 0010 : rectangles) et transformer de sélection. */
const emit = defineEmits<{ update: [id: string, changes: ElementPatch]; select: [id: string] }>();
const boardStore = useBoardStore();
const presence = usePresenceStore();
const transformer = ref<{ getNode(): any } | null>(null);

const rectangles = computed(() =>
  boardStore.elementList.filter((el): el is ShapeElement => el.type === 'SHAPE' && el.shapeType === 'rectangle'),
);
const images = computed(() => boardStore.elementList.filter((el): el is ImageElement => el.type === 'IMAGE'));

function imageConfig(el: ImageElement, element: HTMLImageElement) {
  return { ...baseImageConfig(el), image: element, width: el.width, height: el.height };
}

function baseImageConfig(el: ImageElement) {
  return {
    id: el.id,
    name: 'element',
    x: el.x,
    y: el.y,
    draggable: editable.value,
    onClick: (event: { cancelBubble: boolean }) => {
      event.cancelBubble = true;
      emit('select', el.id);
    },
    onDragend: (event: { target: { x(): number; y(): number } }) => {
      emit('update', el.id, { x: event.target.x(), y: event.target.y() });
    },
  };
}

const polygons = computed(() =>
  boardStore.elementList.filter((el): el is ShapeElement => el.type === 'SHAPE' && el.shapeType === 'polygon'),
);
const selectedPolygon = computed(() => polygons.value.find((el) => el.id === boardStore.selectedId) ?? null);
const circles = computed(() =>
  boardStore.elementList.filter((el): el is ShapeElement => el.type === 'SHAPE' && el.shapeType === 'circle'),
);
const editable = computed(() => boardStore.mode === 'creation');

function isDimmed(el: BoardElement): boolean {
  return presence.highlightedUserId !== null && el.ownerId !== presence.highlightedUserId;
}

/** Propriétés communes aux rectangles et aux ellipses (le cercle est positionné par son centre). */
function baseConfig(el: ShapeElement) {
  return {
    id: el.id,
    name: 'element',
    x: el.x,
    y: el.y,
    fill: el.fillColor,
    // Mise en évidence d'un participant : le reste du board est assombri (tâche 0011).
    opacity: isDimmed(el) ? el.fillOpacity * 0.25 : el.fillOpacity,
    stroke: el.strokeColor ?? undefined,
    strokeWidth: el.strokeWidth,
    draggable: editable.value,
    onClick: (event: { cancelBubble: boolean }) => {
      event.cancelBubble = true;
      emit('select', el.id);
    },
    onDragend: (event: { target: { x(): number; y(): number } }) => {
      emit('update', el.id, { x: event.target.x(), y: event.target.y() });
    },
  };
}

function polygonConfig(el: ShapeElement) {
  return {
    ...baseConfig(el),
    points: el.points,
    closed: true,
    fill: el.fillColor,
    opacity: el.fillOpacity,
  };
}

/** Sommets d'un polygone sélectionné : glisser un sommet modifie la forme (tâche 0015). */
function vertexHandles(el: ShapeElement) {
  const handles: { index: number; x: number; y: number }[] = [];
  for (let i = 0; i < el.points.length; i += 2) {
    handles.push({ index: i, x: el.x + el.points[i], y: el.y + el.points[i + 1] });
  }
  return handles;
}

function onVertexDragEnd(el: ShapeElement | null, index: number, event: { target: { x(): number; y(): number } }) {
  if (!el) return;
  const points = [...el.points];
  points[index] = event.target.x() - el.x;
  points[index + 1] = event.target.y() - el.y;
  emit('update', el.id, { points });
}

function config(el: ShapeElement) {
  return { ...baseConfig(el), width: el.width, height: el.height };
}

function ellipseConfig(el: ShapeElement) {
  return { ...baseConfig(el), radiusX: el.radiusX, radiusY: el.radiusY };
}

const transformerConfig = {
  rotateEnabled: false,
  keepRatio: false,
  enabledAnchors: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
  onTransformend: (event: { target: any }) => {
    const node = event.target;
    const sx = node.scaleX();
    const sy = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);
    if (node.getClassName() === 'Ellipse') {
      emit('update', node.id(), {
        x: node.x(),
        y: node.y(),
        radiusX: Math.max(3, node.radiusX() * sx),
        radiusY: Math.max(3, node.radiusY() * sy),
      });
      return;
    }
    const width = Math.max(5, node.width() * sx);
    const height = Math.max(5, node.height() * sy);
    emit('update', node.id(), { x: node.x(), y: node.y(), width, height });
  },
};

/** Attache le transformer à l'élément sélectionné (rectangles uniquement, en mode Création). */
/** Nombre d'images déjà chargées : le transformer est rattaché quand le nœud d'une image apparaît. */
const loadedImages = computed(() => images.value.filter((el) => imageFor(el.imageUrl)).length);

watch(
  () => [boardStore.selectedId, boardStore.mode, loadedImages.value] as const,
  async ([id, mode]) => {
    await nextTick();
    const node = transformer.value?.getNode();
    if (!node) return;
    const target = id && mode === 'creation' ? (node.getStage()?.find('.element') ?? []).find((n: any) => n.id() === id) : null;
    node.nodes(target ? [target] : []);
    node.getLayer()?.batchDraw();
  },
);
</script>

<template>
  <v-layer>
    <v-rect v-for="el in rectangles" :key="el.id" :config="config(el)" />
    <v-ellipse v-for="el in circles" :key="el.id" :config="ellipseConfig(el)" />
    <v-line v-for="el in polygons" :key="el.id" :config="polygonConfig(el)" />
    <template v-for="el in images" :key="el.id">
      <v-image v-if="imageFor(el.imageUrl)" :config="imageConfig(el, imageFor(el.imageUrl)!)" />
    </template>
    <template v-if="selectedPolygon && editable">
      <v-circle
        v-for="handle in vertexHandles(selectedPolygon)"
        :key="`${selectedPolygon.id}-${handle.index}`"
        :config="{
          x: handle.x,
          y: handle.y,
          radius: 6,
          fill: '#ffffff',
          stroke: '#4169e1',
          strokeWidth: 2,
          draggable: true,
          name: 'vertex-handle',
          onDragend: (event: { target: { x(): number; y(): number } }) => onVertexDragEnd(selectedPolygon, handle.index, event),
        }"
      />
    </template>
    <v-transformer ref="transformer" :config="transformerConfig" />
  </v-layer>
</template>
