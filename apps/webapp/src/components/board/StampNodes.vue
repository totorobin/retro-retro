<script setup lang="ts">
import { computed } from 'vue';
import type { StampElement } from '@retro/shared-types';
import { useBoardStore } from '../../stores/board';
import { imageFor } from '../../composables/imageCache';

/** Pastilles posées sur le board : avatar (image ou initiales), smiley ou symbole. Non déplaçables (tâche 0021). */
const boardStore = useBoardStore();
const stamps = computed(() => boardStore.elementList.filter((el): el is StampElement => el.type === 'STAMP'));

function avatarName(value: string): string {
  return value.startsWith('name:') ? value.slice(5) : '';
}

function initialsOf(name: string): string {
  return name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
}
</script>

<template>
  <v-layer>
    <template v-for="el in stamps" :key="el.id">
      <template v-if="el.stampType === 'avatar' && !el.value.startsWith('name:') && imageFor(el.value)">
        <v-image :config="{ image: imageFor(el.value)!, x: el.x, y: el.y, width: el.size, height: el.size, listening: false }" />
      </template>
      <template v-else-if="el.stampType === 'avatar'">
        <v-circle :config="{ x: el.x + el.size / 2, y: el.y + el.size / 2, radius: el.size / 2, fill: '#4169e1', listening: false }" />
        <v-text :config="{ x: el.x, y: el.y + el.size / 2 - 8, width: el.size, align: 'center', text: initialsOf(avatarName(el.value)), fontSize: 14, fontStyle: 'bold', fill: '#ffffff', listening: false }" />
      </template>
      <v-text
        v-else
        :config="{
          x: el.x,
          y: el.y,
          text: el.value,
          fontSize: el.stampType === 'emoji' ? 32 : 28,
          fontFamily: el.stampType === 'emoji' ? 'system-ui' : 'monospace',
          listening: false,
        }"
      />
    </template>
  </v-layer>
</template>
