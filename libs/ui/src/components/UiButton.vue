<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    type?: 'button' | 'submit';
    disabled?: boolean;
  }>(),
  { variant: 'primary', type: 'button', disabled: false },
);
</script>

<template>
  <button :type="type" :disabled="disabled" :class="['ui-button', `ui-button--${variant}`]">
    <slot />
  </button>
</template>

<style scoped>
.ui-button {
  font: inherit;
  font-weight: 600;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-pill);
  border: 1px solid transparent;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}
.ui-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ui-button--primary {
  background: var(--color-primary);
  color: var(--color-on-primary);
}
.ui-button--primary:hover:not(:disabled) {
  background: var(--color-primary-dark);
}
.ui-button--secondary {
  background: var(--color-surface);
  color: var(--color-text);
  border-color: var(--color-border);
}
.ui-button--ghost {
  background: transparent;
  color: var(--color-primary);
}
.ui-button--danger {
  background: var(--color-error);
  color: var(--color-on-primary);
}
</style>
