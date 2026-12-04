<script setup lang="ts">
import { computed } from 'vue';
import type { ElementPatch, PostitElement, Reaction } from '@retro/shared-types';
import { findZoneColorAt } from '@retro/shared-types';
import { useAuthStore } from '../../stores/auth';
import { useBoardStore } from '../../stores/board';

/**
 * Post-its (tâche 0016) : texte visible par le créateur ou après dévoilement, verrou visible par une bordure
 * de la couleur du détenteur, couleur de la zone adoptée au dépôt, compteurs de réactions.
 */
const emit = defineEmits<{
  update: [id: string, changes: ElementPatch];
  select: [id: string];
  lock: [id: string];
  unlock: [id: string];
}>();
const boardStore = useBoardStore();
const auth = useAuthStore();

const postits = computed(() =>
  boardStore.elementList.filter((el): el is PostitElement => el.type === 'POSTIT'),
);

const me = computed(() => auth.currentUser?.id ?? null);
const editable = computed(() => boardStore.mode === 'presentation');

function canDrag(el: PostitElement): boolean {
  return editable.value && (el.lockedBy === null || el.lockedBy === me.value);
}

function textOf(el: PostitElement): string {
  return el.isTextVisible || el.ownerId === me.value ? el.text : '';
}

function reactionsLabel(reactions: Reaction[]): string {
  return reactions.map((r) => `${r.emoji} ${r.userIds.length}`).join('   ');
}

/** Couleur stable du détenteur du verrou (cadre du post-it). */
function holderColor(userId: string): string {
  let hash = 0;
  for (const char of userId) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return `hsl(${hash} 70% 45%)`;
}

function textColor(): string {
  return getComputedStyle(document.documentElement).getPropertyValue('--postit-text-color').trim() || '#1b1f2a';
}

function config(el: PostitElement) {
  return {
    id: el.id,
    name: 'element',
    x: el.x,
    y: el.y,
    draggable: canDrag(el),
    onClick: (event: { cancelBubble: boolean }) => {
      event.cancelBubble = true;
      emit('select', el.id);
    },
    onDragstart: (event: { cancelBubble: boolean }) => {
      event.cancelBubble = true;
      emit('lock', el.id);
    },
    onDragend: (event: { target: { x(): number; y(): number } }) => {
      const x = event.target.x();
      const y = event.target.y();
      const zoneColor = findZoneColorAt(boardStore.elementList, x + el.width / 2, y + el.height / 2);
      const changes: ElementPatch = { x, y };
      if (zoneColor && zoneColor !== el.color) changes.color = zoneColor;
      emit('update', el.id, changes);
      emit('unlock', el.id);
    },
  };
}

function frameConfig(el: PostitElement) {
  return {
    x: 0,
    y: 0,
    width: el.width,
    height: el.height,
    fill: el.color,
    stroke: el.lockedBy ? holderColor(el.lockedBy) : undefined,
    strokeWidth: el.lockedBy ? 3 : 0,
    shadowColor: 'rgba(0,0,0,0.2)',
    shadowBlur: 6,
    shadowOffsetY: 2,
  };
}

function textConfig(el: PostitElement) {
  return {
    x: 10,
    y: 10,
    width: el.width - 20,
    height: el.height - 20,
    text: textOf(el),
    fontSize: 16,
    fontFamily: 'system-ui',
    fill: textColor(),
    wrap: 'word',
    listening: false,
  };
}

function reactionConfig(el: PostitElement) {
  return { x: 6, y: el.height + 4, text: reactionsLabel(el.reactions), fontSize: 14, fill: textColor(), listening: false };
}
</script>

<template>
  <v-layer>
    <v-group v-for="el in postits" :key="el.id" :config="config(el)">
      <v-rect :config="frameConfig(el)" />
      <v-text :config="textConfig(el)" />
      <v-text v-if="el.reactions.length" :config="reactionConfig(el)" />
    </v-group>
  </v-layer>
</template>
