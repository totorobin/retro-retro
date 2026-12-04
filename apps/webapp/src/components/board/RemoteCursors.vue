<script setup lang="ts">
import { computed } from 'vue';
import { usePresenceStore } from '../../stores/presence';

/** Curseurs des autres participants, en coordonnées du canevas (ADR-0015). */
const presence = usePresenceStore();

const cursors = computed(() => Object.values(presence.cursors));

/** Couleur stable par utilisateur (identité visuelle des curseurs). */
function colorOf(userId: string): string {
  let hash = 0;
  for (const char of userId) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return `hsl(${hash} 70% 45%)`;
}
</script>

<template>
  <v-layer>
    <v-group v-for="cursor in cursors" :key="cursor.userId" :config="{ x: cursor.x, y: cursor.y, name: 'remote-cursor', listening: false }">
      <v-line :config="{ points: [0, 0, 0, 18, 5, 13, 9, 20, 12, 18, 7, 12, 14, 12], closed: true, fill: colorOf(cursor.userId), stroke: '#ffffff', strokeWidth: 1 }" />
      <v-text :config="{ x: 14, y: 14, text: cursor.userName, fontSize: 12, fill: colorOf(cursor.userId), padding: 2 }" />
    </v-group>
  </v-layer>
</template>
