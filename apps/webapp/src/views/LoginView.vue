<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

/** Conserve la destination (`?boardId=` ou `?squadId=`) pour la reprendre après Google. */
const loginHref = computed(() => {
  const params = new URLSearchParams();
  if (typeof route.query.boardId === 'string') params.set('boardId', route.query.boardId);
  else if (typeof route.query.squadId === 'string') params.set('squadId', route.query.squadId);
  const query = params.toString();
  return `/auth/google${query ? `?${query}` : ''}`;
});
</script>

<template>
  <main class="login">
    <section class="login__card">
      <h1>Rétro Rétro</h1>
      <p>Connectez-vous avec votre compte Google pour rejoindre vos rétrospectives.</p>
      <a class="login__button" :href="loginHref" data-testid="google-login">Se connecter avec Google</a>
      <p v-if="route.query.error === 'google-disabled'" class="login__notice" role="alert">
        La connexion Google n'est pas configurée sur ce serveur (GOOGLE_CLIENT_ID absent).
      </p>
    </section>
  </main>
</template>

<style scoped>
.login {
  min-height: 100%;
  display: grid;
  place-items: center;
  padding: var(--space-4);
}
.login__card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  padding: var(--space-8);
  width: min(420px, 100%);
  display: grid;
  gap: var(--space-4);
  text-align: center;
}
.login__notice {
  color: var(--color-warning);
  margin: 0;
}
.login__button {
  background: var(--color-primary);
  color: var(--color-on-primary);
  text-decoration: none;
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-pill);
  font-weight: 600;
}
</style>
