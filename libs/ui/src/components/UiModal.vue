<script setup lang="ts">
const props = defineProps<{ title: string }>();
const emit = defineEmits<{ close: [] }>();

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close');
}
</script>

<template>
  <div class="ui-modal-backdrop" @click.self="emit('close')" @keydown="onKeydown">
    <section class="ui-modal" role="dialog" aria-modal="true" :aria-label="props.title" data-testid="modal">
      <header class="ui-modal__header">
        <h2>{{ props.title }}</h2>
        <button type="button" class="ui-modal__close" aria-label="Fermer" @click="emit('close')">×</button>
      </header>
      <div class="ui-modal__body">
        <slot />
      </div>
      <footer v-if="$slots.footer" class="ui-modal__footer">
        <slot name="footer" />
      </footer>
    </section>
  </div>
</template>

<style scoped>
.ui-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgb(0 0 0 / 0.35);
  display: grid;
  place-items: center;
  z-index: 100;
  padding: var(--space-4);
}
.ui-modal {
  background: var(--color-surface);
  color: var(--color-text);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  width: min(480px, 100%);
  max-height: 90vh;
  overflow: auto;
}
.ui-modal__header,
.ui-modal__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4);
}
.ui-modal__header h2 {
  margin: 0;
  font-size: 1.125rem;
}
.ui-modal__body {
  padding: 0 var(--space-4) var(--space-4);
}
.ui-modal__footer {
  justify-content: flex-end;
  border-top: 1px solid var(--color-border);
}
.ui-modal__close {
  background: none;
  border: none;
  font-size: 1.5rem;
  line-height: 1;
  color: var(--color-text-muted);
  cursor: pointer;
}
</style>
