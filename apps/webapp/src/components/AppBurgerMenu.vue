<script setup lang="ts">
import { ref } from 'vue';

/** Menu burger générique : le contenu (actions) est fourni par la page via le slot par défaut. */
const open = ref(false);
const emit = defineEmits<{ open: [] }>();

function toggle() {
  open.value = !open.value;
  if (open.value) emit('open');
}

function close() {
  open.value = false;
}

defineExpose({ close });
</script>

<template>
  <div class="burger">
    <button
      type="button"
      class="burger__button"
      aria-label="Menu"
      aria-haspopup="menu"
      :aria-expanded="open"
      data-testid="burger-button"
      @click="toggle"
    >
      <span aria-hidden="true">☰</span>
    </button>
    <nav v-if="open" class="burger__panel" role="menu" data-testid="burger-menu" @click="close">
      <slot />
    </nav>
  </div>
</template>

<style scoped>
.burger {
  position: relative;
}
.burger__button {
  font-size: 1.25rem;
  background: none;
  border: none;
  color: var(--color-text);
  cursor: pointer;
  padding: var(--space-1) var(--space-2);
}
.burger__panel {
  position: absolute;
  top: calc(100% + var(--space-2));
  left: 0;
  min-width: 260px;
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  padding: var(--space-2);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  z-index: 50;
}
.burger__panel :deep(.burger-item) {
  text-align: left;
  background: none;
  border: none;
  color: inherit;
  font: inherit;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  cursor: pointer;
}
.burger__panel :deep(.burger-item:hover) {
  background: var(--color-primary-light);
}
.burger__panel :deep(.burger-item--danger) {
  color: var(--color-error);
}
.burger__panel :deep(.burger-section) {
  font-size: 0.75rem;
  text-transform: uppercase;
  color: var(--color-text-muted);
  padding: var(--space-2) var(--space-3) var(--space-1);
}
</style>
