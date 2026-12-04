<script setup lang="ts">
import { computed } from 'vue';
import type { ElementPatch, TextElement } from '@retro/shared-types';
import { textEdit } from '../../composables/useTextEditing';
import { useBoardStore } from '../../stores/board';

/** Blocs de texte du board (tâche 0019) : rendu Konva avec retour à la ligne, édition par double-clic. */
const emit = defineEmits<{
  update: [id: string, changes: ElementPatch];
  select: [id: string];
  edit: [id: string];
}>();
const boardStore = useBoardStore();

const texts = computed(() => boardStore.elementList.filter((el): el is TextElement => el.type === 'TEXT'));
const editable = computed(() => boardStore.mode === 'creation');

function config(el: TextElement) {
  const editing = textEdit.value?.id === el.id;
  return {
    id: el.id,
    name: 'element',
    x: el.x,
    y: el.y,
    width: el.width,
    text: editing ? '' : el.content,
    fontSize: el.fontSize,
    fontFamily: 'system-ui',
    fill: el.fontColor,
    wrap: 'word',
    draggable: editable.value,
    onClick: (event: { cancelBubble: boolean }) => {
      event.cancelBubble = true;
      emit('select', el.id);
    },
    onDblclick: (event: { cancelBubble: boolean }) => {
      event.cancelBubble = true;
      emit('edit', el.id);
    },
    onDragend: (event: { target: { x(): number; y(): number } }) => {
      emit('update', el.id, { x: event.target.x(), y: event.target.y() });
    },
  };
}
</script>

<template>
  <v-layer>
    <v-text v-for="el in texts" :key="el.id" :config="config(el)" />
  </v-layer>
</template>
