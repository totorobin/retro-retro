<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { UiButton } from '@retro/ui';
import { api } from '../api';
import { ApiError } from '../services/http';
import { useAuthStore } from '../stores/auth';

/** Tâche 0005 : rejoindre ou créer une squad. */
const router = useRouter();
const auth = useAuthStore();
const squadName = ref('');
const inviteLink = ref('');
const error = ref('');

async function createSquad() {
  error.value = '';
  if (!squadName.value.trim()) {
    error.value = 'Le nom de la squad est obligatoire';
    return;
  }
  try {
    const squad = await api.createSquad(squadName.value.trim());
    await router.push(`/squad/${squad.id}`);
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Création impossible';
  }
}

async function joinWithLink() {
  error.value = '';
  let url: URL;
  try {
    url = new URL(inviteLink.value.trim(), window.location.origin);
  } catch {
    error.value = 'Lien d\'invitation invalide';
    return;
  }
  const boardId = url.searchParams.get('boardId');
  const squadId = url.searchParams.get('squadId');
  if (!boardId && !squadId) {
    error.value = 'Le lien doit contenir un boardId ou un squadId';
    return;
  }
  await router.push({ path: '/', query: boardId ? { boardId } : { squadId: squadId! } });
}
</script>

<template>
  <main class="onboarding">
    <header class="onboarding__header">
      <h1>Bienvenue {{ auth.currentUser?.firstName }}</h1>
      <p>Rejoignez une squad existante ou créez la vôtre pour commencer.</p>
    </header>

    <form class="onboarding__card" data-testid="create-squad-form" @submit.prevent="createSquad">
      <h2>Créer une squad</h2>
      <label for="squad-name">Nom de la squad</label>
      <input id="squad-name" v-model="squadName" name="squadName" type="text" maxlength="80" />
      <UiButton type="submit">Créer la squad</UiButton>
    </form>

    <form class="onboarding__card" data-testid="join-squad-form" @submit.prevent="joinWithLink">
      <h2>Rejoindre une squad</h2>
      <label for="invite-link">Lien d'invitation</label>
      <input id="invite-link" v-model="inviteLink" name="inviteLink" type="text" />
      <UiButton type="submit" variant="secondary">Rejoindre</UiButton>
    </form>

    <p v-if="error" class="onboarding__error" role="alert">{{ error }}</p>
  </main>
</template>

<style scoped>
.onboarding {
  max-width: 640px;
  margin: 0 auto;
  padding: var(--space-8) var(--space-4);
  display: grid;
  gap: var(--space-6);
}
.onboarding__header p {
  color: var(--color-text-muted);
}
.onboarding__card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-6);
  display: grid;
  gap: var(--space-3);
}
.onboarding__card input {
  font: inherit;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-background);
  color: var(--color-text);
}
.onboarding__error {
  color: var(--color-error);
}
</style>
