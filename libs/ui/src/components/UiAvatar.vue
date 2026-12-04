<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    src?: string | null;
    name: string;
    size?: number;
    online?: boolean;
  }>(),
  { src: null, size: 40, online: true },
);

const initials = computed(() =>
  props.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join(''),
);

/** Couleur stable dérivée du nom (utilisée pour le fond des initiales). */
const background = computed(() => {
  let hash = 0;
  for (const char of props.name) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return `hsl(${hash} 60% 45%)`;
});
</script>

<template>
  <span
    class="ui-avatar"
    :class="{ 'ui-avatar--offline': !online }"
    :style="{ width: `${size}px`, height: `${size}px`, background: src ? undefined : background }"
    :title="name"
    :aria-label="name"
  >
    <img v-if="src" :src="src" :alt="name" />
    <span v-else class="ui-avatar__initials">{{ initials }}</span>
  </span>
</template>

<style scoped>
.ui-avatar {
  display: inline-grid;
  place-items: center;
  border-radius: 50%;
  overflow: hidden;
  color: var(--color-on-primary);
  font-weight: 700;
  font-size: 0.75rem;
  border: 2px solid var(--color-surface);
  box-shadow: var(--shadow-sm);
  flex-shrink: 0;
}
.ui-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ui-avatar--offline {
  filter: grayscale(1);
  opacity: 0.5;
}
</style>
