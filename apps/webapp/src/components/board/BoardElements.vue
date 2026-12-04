<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import type { BoardElement, ElementPatch, ShapeElement } from '@retro/shared-types';
import { useBoardStore } from '../../stores/board';
import { usePresenceStore } from '../../stores/presence';

/** Rendu Konva des éléments (tâche 0010 : rectangles) et transformer de sélection. */
const emit = defineEmits<{ update: [id: string, changes: ElementPatch]; select: [id: string] }>();
const boardStore = useBoardStore();
const presence = usePresenceStore();
const transformer = ref<{ getNode(): any } | null>(null);

const rectangles = computed(() =>
  boardStore.elementList.filter((el): el is ShapeElement => el.type === 'SHAPE' && el.shapeType === 'rectangle'),
);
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
watch(
  () => [boardStore.selectedId, boardStore.mode] as const,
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
    <v-transformer ref="transformer" :config="transformerConfig" />
  </v-layer>
</template>
