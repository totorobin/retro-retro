<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../api';
import { useSquadStore } from '../stores/squad';

/**
 * Point d'entrée `/` (tâche 0002, section 8) :
 * - `?boardId=` → rejoint la squad propriétaire et ouvre le board
 * - `?squadId=` → rejoint la squad et ouvre sa page d'accueil
 * - sans paramètre → première squad, ou page d'onboarding si l'utilisateur n'en a aucune
 */
const route = useRoute();
const router = useRouter();
const squads = useSquadStore();

onMounted(async () => {
  const { boardId, squadId } = route.query;
  try {
    if (typeof boardId === 'string') {
      const joined = await api.joinBoard(boardId);
      await router.replace(`/board/${joined.boardId}`);
      return;
    }
    if (typeof squadId === 'string') {
      await api.joinSquad(squadId);
      await router.replace(`/squad/${squadId}`);
      return;
    }
    const mine = await squads.loadMySquads();
    await router.replace(mine.length > 0 ? `/squad/${mine[0].id}` : '/onboarding');
  } catch {
    await router.replace('/onboarding');
  }
});
</script>

<template>
  <main class="home-redirect" aria-live="polite">Chargement de votre espace…</main>
</template>

<style scoped>
.home-redirect {
  min-height: 100%;
  display: grid;
  place-items: center;
  color: var(--color-text-muted);
}
</style>
