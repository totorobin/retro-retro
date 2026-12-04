<script setup lang="ts">
import { computed } from 'vue';
import { useBoardStore, type Tool } from '../../stores/board';

/** Barre d'outils gauche : les outils dépendent du mode actif (tâche 0007). */
const boardStore = useBoardStore();

interface ToolDef {
  tool: Tool;
  label: string;
  icon: string;
}

const CREATION_TOOLS: ToolDef[] = [
  { tool: 'rectangle', label: 'Rectangle', icon: '▭' },
  { tool: 'circle', label: 'Cercle / ovale', icon: '◯' },
  { tool: 'polygon', label: 'Polygone', icon: '⬠' },
  { tool: 'image', label: 'Image', icon: '▣' },
  { tool: 'text', label: 'Texte', icon: 'T' },
];

const PRESENTATION_TOOLS: ToolDef[] = [
  { tool: 'postit', label: 'Post-it', icon: '✎' },
  { tool: 'laser', label: 'Trait laser', icon: '✦' },
  { tool: 'avatar', label: 'Pastilles avatars', icon: '☺' },
  { tool: 'emoji', label: 'Pastilles smileys', icon: '★' },
  { tool: 'symbol', label: 'Pastilles symboles', icon: '✓' },
];

const tools = computed(() => (boardStore.mode === 'creation' ? CREATION_TOOLS : PRESENTATION_TOOLS));
const testId = (tool: Tool) => (['avatar', 'emoji', 'symbol'].includes(tool) ? `tool-stamp-${tool}` : `tool-${tool}`);
</script>

<template>
  <nav class="toolbar" data-testid="toolbar-left" :data-mode="boardStore.mode" aria-label="Outils du board">
    <button
      v-for="def in tools"
      :key="def.tool"
      type="button"
      class="toolbar__tool"
      :data-testid="testId(def.tool)"
      :aria-label="def.label"
      :aria-pressed="boardStore.tool === def.tool"
      :title="def.label"
      @click="boardStore.setTool(def.tool)"
    >
      <span aria-hidden="true">{{ def.icon }}</span>
    </button>
  </nav>
</template>

<style scoped>
.toolbar {
  position: absolute;
  left: var(--space-4);
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-2);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  z-index: 10;
}
.toolbar__tool {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  background: none;
  color: var(--color-text);
  font-size: 1.1rem;
  cursor: pointer;
}
.toolbar__tool[aria-pressed='true'] {
  background: var(--color-primary-light);
  border-color: var(--color-primary);
}
</style>
