<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { BoardElement, ElementPatch, PostitElement, ShapeElement, TextElement } from '@retro/shared-types';
import { getSocket } from '../../services/socket';
import { useAuthStore } from '../../stores/auth';
import { useBoardStore } from '../../stores/board';

/** Panneau de propriétés : formes (mode Création) et post-its (mode Présentation). Modifications immédiates (LWW). */
const boardStore = useBoardStore();
const auth = useAuthStore();

const REACTIONS = ['👍', '❤️', '😂', '🎉', '👀', '💡'];

const selected = computed<BoardElement | null>(() =>
  boardStore.selectedId ? boardStore.elements[boardStore.selectedId] ?? null : null,
);
const shape = computed<ShapeElement | null>(() =>
  selected.value?.type === 'SHAPE' && boardStore.mode === 'creation' ? selected.value : null,
);
const postit = computed<PostitElement | null>(() =>
  selected.value?.type === 'POSTIT' && boardStore.mode === 'presentation' ? selected.value : null,
);
const text = computed(() =>
  selected.value?.type === 'TEXT' && boardStore.mode === 'creation' ? selected.value : null,
);
const isAuthor = computed(() => postit.value?.ownerId === auth.currentUser?.id);
const canDelete = computed(() => isAuthor.value || boardStore.isOwner);

const draftText = ref('');
watch(postit, (el) => {
  draftText.value = el?.text ?? '';
});

const paletteColors = computed(() =>
  Array.from({ length: 8 }, (_, i) =>
    getComputedStyle(document.documentElement).getPropertyValue(`--postit-color-${i + 1}`).trim(),
  ),
);

function send(changes: ElementPatch) {
  const element = selected.value;
  if (!element || !boardStore.board) return;
  boardStore.patchElement(element.id, changes);
  getSocket().emit('element:update', { boardId: boardStore.board.id, elementId: element.id, changes });
}

const onFillColor = (event: Event) => send({ fillColor: (event.target as HTMLInputElement).value } as ElementPatch);
const onOpacity = (event: Event) =>
  send({ fillOpacity: Number((event.target as HTMLInputElement).value) / 100 } as ElementPatch);
const onPostitColor = (event: Event) => send({ postitDefaultColor: (event.target as HTMLInputElement).value } as ElementPatch);
const onStrokeWidth = (event: Event) => send({ strokeWidth: Number((event.target as HTMLInputElement).value) } as ElementPatch);

function saveText() {
  if (postit.value && draftText.value !== postit.value.text) send({ text: draftText.value } as ElementPatch);
}

function reveal() {
  send({ isTextVisible: true } as ElementPatch);
}

function setColor(color: string) {
  send({ color } as ElementPatch);
}

function react(emoji: string) {
  if (!selected.value || !boardStore.board) return;
  getSocket().emit('element:react', { boardId: boardStore.board.id, elementId: selected.value.id, emoji });
}

function remove() {
  if (!selected.value || !boardStore.board) return;
  getSocket().emit('element:delete', { boardId: boardStore.board.id, elementId: selected.value.id });
}
</script>

<template>
  <aside v-if="text" class="properties" data-testid="properties-panel" data-element-type="text">
    <label>
      Taille de police
      <input data-testid="prop-font-size" type="number" min="8" max="96" :value="text.fontSize" @change="(e) => send({ fontSize: Number((e.target as HTMLInputElement).value) } as ElementPatch)" />
    </label>
    <label>
      Couleur du texte
      <input data-testid="prop-font-color" type="color" :value="text.fontColor" @change="(e) => send({ fontColor: (e.target as HTMLInputElement).value } as ElementPatch)" />
    </label>
  </aside>
  <aside v-else-if="shape" class="properties" data-testid="properties-panel" :data-element-type="shape.shapeType">
    <label>
      Couleur de fond
      <input data-testid="prop-fill-color" type="color" :value="shape.fillColor" @change="onFillColor" />
    </label>
    <label>
      Opacité (%)
      <input data-testid="prop-fill-opacity" type="range" min="0" max="100" :value="Math.round(shape.fillOpacity * 100)" @change="onOpacity" />
    </label>
    <label>
      Épaisseur de bordure
      <input data-testid="prop-stroke-width" type="number" min="0" max="20" :value="shape.strokeWidth" @change="onStrokeWidth" />
    </label>
    <label>
      Couleur par défaut des post-its
      <input data-testid="prop-postit-default-color" type="color" :value="shape.postitDefaultColor || '#fff59d'" @change="onPostitColor" />
    </label>
  </aside>

  <aside v-else-if="postit" class="properties" data-testid="properties-panel" data-element-type="postit">
    <label v-if="isAuthor">
      Texte
      <textarea
        data-testid="postit-editor"
        rows="3"
        :value="draftText"
        autofocus
        @input="draftText = ($event.target as HTMLTextAreaElement).value"
        @blur="saveText"
      />
    </label>
    <p v-else class="properties__hint">Post-it de {{ postit.ownerId === auth.currentUser?.id ? 'vous' : 'un autre participant' }}</p>

    <button v-if="isAuthor && !postit.isTextVisible" type="button" data-testid="prop-reveal" @click="reveal">
      Rendre visible
    </button>

    <div v-if="isAuthor" class="properties__palette" aria-label="Couleur du post-it">
      <button
        v-for="(color, i) in paletteColors"
        :key="i"
        type="button"
        data-testid="prop-postit-color"
        :data-color="color"
        :style="{ background: color }"
        :aria-label="`Couleur ${i + 1}`"
        @click="setColor(color)"
      />
    </div>

    <div class="properties__reactions">
      <button
        v-for="emoji in REACTIONS"
        :key="emoji"
        type="button"
        data-testid="reaction-option"
        :data-emoji="emoji"
        @click="react(emoji)"
      >
        {{ emoji }}
      </button>
    </div>

    <button v-if="canDelete" type="button" class="properties__delete" data-testid="prop-delete" @click="remove">
      Supprimer
    </button>
  </aside>
</template>

<style scoped>
.properties {
  position: absolute;
  right: var(--space-4);
  bottom: var(--space-4);
  display: grid;
  gap: var(--space-2);
  padding: var(--space-3);
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  z-index: 10;
  font-size: 0.9rem;
  max-width: 280px;
}
.properties label {
  display: grid;
  gap: var(--space-1);
}
.properties textarea {
  font: inherit;
  padding: var(--space-2);
  background: var(--color-background);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  resize: vertical;
}
.properties__palette,
.properties__reactions {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}
.properties__palette button {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px solid var(--color-border);
  cursor: pointer;
}
.properties__reactions button,
.properties button {
  font: inherit;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-text);
  cursor: pointer;
}
.properties__delete {
  color: var(--color-error) !important;
}
.properties__hint {
  color: var(--color-text-muted);
  margin: 0;
}
</style>
