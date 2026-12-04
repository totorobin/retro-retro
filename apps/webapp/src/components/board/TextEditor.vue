<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { textEdit } from '../../composables/useTextEditing';
import { useBoardStore } from '../../stores/board';
import { useTextCommit } from '../../composables/useTextCommit';

/** Éditeur inline : textarea superposée au canevas, à la position écran du bloc (tâche 0019). */
const boardStore = useBoardStore();
const { commit, cancel } = useTextCommit();
const draft = ref('');
const area = ref<HTMLTextAreaElement | null>(null);

watch(textEdit, async (edit) => {
  draft.value = edit?.initial ?? '';
  await nextTick();
  area.value?.focus();
});

const style = computed(() => {
  const edit = textEdit.value;
  if (!edit) return {};
  const { x, y, scale } = boardStore.viewport;
  return {
    left: `${x + edit.x * scale}px`,
    top: `${y + edit.y * scale}px`,
    width: `${Math.max(120, edit.width * scale)}px`,
    fontSize: `${edit.fontSize * scale}px`,
    color: edit.fontColor,
  };
});

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.stopPropagation();
    commit(draft.value);
  }
}
</script>

<template>
  <textarea
    v-if="textEdit"
    ref="area"
    v-model="draft"
    class="text-editor"
    data-testid="text-editor"
    :style="style"
    @keydown="onKeydown"
    @blur="commit(draft)"
    @mousedown.stop
  />
</template>

<style scoped>
.text-editor {
  position: absolute;
  min-height: 2em;
  font-family: system-ui;
  background: var(--color-surface);
  border: 1px dashed var(--color-primary);
  border-radius: var(--radius-sm);
  padding: var(--space-1);
  resize: none;
  z-index: 12;
}
</style>
