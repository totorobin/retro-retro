<script setup lang="ts">
import { computed } from 'vue';
import { geometryOf, type DraftKind } from '../../composables/useShapeDraft';

/** Aperçu pointillé d'une forme pendant son tracé (rectangle ou cercle) — tâches 0010 et 0014. */
const props = defineProps<{
  draft: { kind: DraftKind; x0: number; y0: number; x1: number; y1: number; shift: boolean } | null;
}>();

const geometry = computed(() => (props.draft ? geometryOf(props.draft) : null));
const common = { stroke: '#4169e1', dash: [6, 4], strokeWidth: 1.5, listening: false };
</script>

<template>
  <v-layer v-if="geometry">
    <v-rect
      v-if="geometry.shapeType === 'rectangle'"
      :config="{ x: geometry.x, y: geometry.y, width: geometry.width, height: geometry.height, ...common }"
    />
    <v-ellipse
      v-else
      :config="{ x: geometry.x, y: geometry.y, radiusX: geometry.radiusX, radiusY: geometry.radiusY, ...common }"
    />
  </v-layer>
</template>
