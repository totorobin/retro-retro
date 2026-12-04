<script setup lang="ts">
import AppBurgerMenu from './AppBurgerMenu.vue';

withDefaults(defineProps<{ title: string; titleTestid?: string }>(), { titleTestid: 'header-title' });
</script>

<template>
  <header class="app-header">
    <div class="app-header__left">
      <AppBurgerMenu>
        <slot name="menu" />
      </AppBurgerMenu>
      <h1 class="app-header__title" :data-testid="titleTestid">{{ title }}</h1>
    </div>
    <div class="app-header__center">
      <slot name="center" />
    </div>
    <div class="app-header__right">
      <slot name="right" />
    </div>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-2) var(--space-4);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  position: relative;
  z-index: 20;
}
.app-header__left,
.app-header__right,
.app-header__center {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.app-header__title {
  font-size: 1.125rem;
  font-weight: 700;
}
</style>
