<script setup lang="ts">
import type { ElementPatch } from '@retro/shared-types';
import BoardElements from './BoardElements.vue';
import TextNodes from './TextNodes.vue';
import PostitNodes from './PostitNodes.vue';
import StampNodes from './StampNodes.vue';

/** Couches du contenu du board (éléments, textes, post-its, pastilles) ; les événements sont relayés au canevas. */
const emit = defineEmits<{
  select: [id: string];
  update: [id: string, changes: ElementPatch];
  lock: [id: string];
  unlock: [id: string];
  edit: [id: string];
}>();
</script>

<template>
  <BoardElements @select="(id: string) => emit('select', id)" @update="(id: string, changes: ElementPatch) => emit('update', id, changes)" />
  <TextNodes
    @select="(id: string) => emit('select', id)"
    @update="(id: string, changes: ElementPatch) => emit('update', id, changes)"
    @edit="(id: string) => emit('edit', id)"
  />
  <PostitNodes
    @select="(id: string) => emit('select', id)"
    @update="(id: string, changes: ElementPatch) => emit('update', id, changes)"
    @lock="(id: string) => emit('lock', id)"
    @unlock="(id: string) => emit('unlock', id)"
  />
  <StampNodes />
</template>
