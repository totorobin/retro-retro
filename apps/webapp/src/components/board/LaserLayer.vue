<script setup lang="ts">
import { computed } from 'vue';
import { laserStrokes } from '../../composables/laserStrokes';

/** Calque des traits laser (au-dessus des éléments, sous les curseurs). Couleur lue dans le thème. */
const laserColor = computed(() => {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--color-laser').trim();
  return value || '#e53935';
});
</script>

<template>
  <v-layer>
    <v-line
      v-for="stroke in laserStrokes"
      :key="stroke.id"
      :config="{
        points: stroke.points,
        stroke: laserColor,
        strokeWidth: 4,
        lineCap: 'round',
        lineJoin: 'round',
        listening: false,
        name: 'laser',
      }"
    />
  </v-layer>
</template>
