<script setup lang="ts">
import { ref } from 'vue';
import { UiAvatar } from '@retro/ui';
import { usePresenceStore } from '../../stores/presence';

/** Participants du board en haut à droite : avatars, grisés si hors ligne, nom au survol, clic = mise en évidence (tâche 0011). */
const presence = usePresenceStore();
const hovered = ref<string | null>(null);
</script>

<template>
  <ul class="participants" data-testid="participant-list" aria-label="Participants">
    <li
      v-for="p in presence.participants"
      :key="p.id"
      class="participants__item"
      data-testid="participant"
      :data-user-id="p.id"
      :data-online="p.online"
      :data-highlighted="presence.highlightedUserId === p.id"
      :aria-pressed="presence.highlightedUserId === p.id"
      role="button"
      tabindex="0"
      @mouseenter="hovered = p.id"
      @mouseleave="hovered = null"
      @click="presence.toggleHighlight(p.id)"
      @keydown.enter.prevent="presence.toggleHighlight(p.id)"
    >
      <UiAvatar
        :src="p.avatarUrl"
        :name="`${p.firstName} ${p.lastName}`.trim()"
        :online="p.online"
        :size="36"
      />
      <span v-if="hovered === p.id" class="participants__tooltip" data-testid="participant-tooltip">
        {{ p.firstName }} {{ p.lastName }}
      </span>
    </li>
  </ul>
</template>

<style scoped>
.participants {
  position: absolute;
  top: var(--space-4);
  right: var(--space-4);
  display: flex;
  gap: var(--space-2);
  list-style: none;
  margin: 0;
  padding: 0;
  z-index: 10;
}
.participants__item {
  position: relative;
  cursor: pointer;
  border-radius: 50%;
  outline-offset: 2px;
}
.participants__item[data-highlighted='true'] {
  outline: 3px solid var(--color-primary);
}
.participants__tooltip {
  position: absolute;
  top: calc(100% + var(--space-2));
  right: 0;
  white-space: nowrap;
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: var(--space-1) var(--space-2);
  box-shadow: var(--shadow-sm);
  font-size: 0.8rem;
}
</style>
