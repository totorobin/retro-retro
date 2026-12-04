<script setup lang="ts">
/* Squelette : le canevas Konva, la présence et les outils sont implémentés dans les tâches 0006 à 0021. */
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../api';
import { useBoardStore } from '../stores/board';

const route = useRoute();
const router = useRouter();
const boardStore = useBoardStore();
const loadError = ref('');

onMounted(async () => {
  try {
    boardStore.load(await api.getBoard(String(route.params.boardId)));
  } catch {
    loadError.value = 'Board introuvable ou accès refusé';
  }
});

function leave() {
  void router.push('/');
}
</script>

<template>
  <main class="board-page">
    <p v-if="loadError" role="alert">{{ loadError }}</p>
    <h1 v-else data-testid="board-title">{{ boardStore.board?.title }}</h1>
    <button type="button" data-testid="leave-board" @click="leave">Quitter le board</button>
  </main>
</template>

<style scoped>
.board-page {
  padding: var(--space-4);
  display: grid;
  gap: var(--space-3);
}
</style>
