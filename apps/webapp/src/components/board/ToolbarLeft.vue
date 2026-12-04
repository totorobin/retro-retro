<script setup lang="ts">
import { computed } from 'vue';
import { ref } from 'vue';
import { useBoardStore, type Tool } from '../../stores/board';
import { useImageImport } from '../../composables/useImageImport';
import StampPopup from './StampPopup.vue';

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

/** Outil image : ouvre le sélecteur de fichier, l'import se fait à la sélection (tâche 0017). */
const fileInput = ref<HTMLInputElement | null>(null);
const importImage = useImageImport();

/** Popup ouvert par un bouton de pastille (avatars, smileys ou symboles). */
const openStamp = ref<'avatar' | 'emoji' | 'symbol' | null>(null);

function onToolClick(tool: Tool) {
  if (tool === 'avatar' || tool === 'emoji' || tool === 'symbol') {
    openStamp.value = openStamp.value === tool ? null : tool;
    return;
  }
  boardStore.setTool(tool);
  if (tool === 'image') fileInput.value?.click();
}

async function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (file) await importImage(file);
}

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
      @click="onToolClick(def.tool)"
    >
      <span aria-hidden="true">{{ def.icon }}</span>
    </button>
    <StampPopup v-if="openStamp" :kind="openStamp" @close="openStamp = null" />
    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      data-testid="image-input"
      class="toolbar__file"
      @change="onFileSelected"
    />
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
.toolbar__file {
  display: none;
}
.toolbar__tool[aria-pressed='true'] {
  background: var(--color-primary-light);
  border-color: var(--color-primary);
}
</style>
