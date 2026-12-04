<script setup lang="ts">
import { computed } from 'vue';

/** Aperçu du polygone en cours de tracé : segments posés, segment vers le curseur, sommets (tâche 0015). */
const props = defineProps<{ vertices: number[]; cursor: { x: number; y: number } | null }>();

const preview = computed(() =>
  props.cursor ? [...props.vertices, props.cursor.x, props.cursor.y] : [...props.vertices],
);

const dots = computed(() => {
  const result: { x: number; y: number }[] = [];
  for (let i = 0; i < props.vertices.length; i += 2) result.push({ x: props.vertices[i], y: props.vertices[i + 1] });
  return result;
});
</script>

<template>
  <v-layer :config="{ listening: false }">
    <v-line :config="{ points: preview, stroke: '#4169e1', strokeWidth: 1.5, dash: [6, 4] }" />
    <v-circle v-for="(dot, i) in dots" :key="i" :config="{ x: dot.x, y: dot.y, radius: 4, fill: '#4169e1' }" />
  </v-layer>
</template>
