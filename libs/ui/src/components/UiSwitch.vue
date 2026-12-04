<script setup lang="ts">
const model = defineModel<boolean>({ default: false });
defineProps<{ label: string }>();
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="model"
    :aria-label="label"
    :class="['ui-switch', { 'ui-switch--on': model }]"
    @click="model = !model"
  >
    <span class="ui-switch__knob" />
    <span class="ui-switch__label">{{ label }}</span>
  </button>
</template>

<style scoped>
.ui-switch {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  padding: var(--space-1) var(--space-3);
  font: inherit;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
}
.ui-switch__knob {
  width: 28px;
  height: 16px;
  border-radius: var(--radius-pill);
  background: var(--color-border);
  position: relative;
  transition: background-color 0.15s ease;
}
.ui-switch__knob::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--color-surface);
  transition: transform 0.15s ease;
}
.ui-switch--on .ui-switch__knob {
  background: var(--color-primary);
}
.ui-switch--on .ui-switch__knob::after {
  transform: translateX(12px);
}
</style>
