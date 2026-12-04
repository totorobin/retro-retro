<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { UiAvatar, UiButton, UiModal } from '@retro/ui';
import type { Board, SquadPresence } from '@retro/shared-types';
import { api } from '../api';
import { ApiError } from '../services/http';
import { getSocket } from '../services/socket';
import { useAuthStore } from '../stores/auth';
import { useSquadStore } from '../stores/squad';
import { useThemeStore } from '../stores/theme';
import AppHeader from '../components/AppHeader.vue';

/** Tâche 0004 (page d'accueil) : membres, boards, présence temps réel, création de board. */
const route = useRoute();
const router = useRouter();
const squadStore = useSquadStore();
const auth = useAuthStore();
const theme = useThemeStore();

const squadId = computed(() => String(route.params.squadId));
const showCreate = ref(false);
const newBoardTitle = ref('');
const formError = ref('');
const confirmLeave = ref(false);
const leaveError = ref('');

const squad = computed(() => squadStore.current);
const isMember = (userId: string) => squadStore.onlineUserIds.includes(userId);
const memberName = (profile: { firstName: string; lastName: string } | null) =>
  profile ? `${profile.firstName} ${profile.lastName}`.trim() : 'Membre';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

const onPresence = (presence: SquadPresence) => squadStore.applyPresence(presence);
const onThumbnail = (payload: { boardId: string; thumbnailUrl: string }) => {
  if (payload.thumbnailUrl) squadStore.updateBoardThumbnail(payload.boardId, payload.thumbnailUrl);
};

async function loadSquadPage() {
  try {
    await Promise.all([squadStore.loadSquad(squadId.value), squadStore.loadMySquads()]);
  } catch {
    await router.replace('/onboarding');
    return;
  }
  getSocket().emit('squad:join', { squadId: squadId.value });
}

onMounted(() => {
  const socket = getSocket();
  socket.on('squad:presence', onPresence);
  socket.on('board:thumbnailUpdated', onThumbnail);
  void loadSquadPage();
});

// Changer de squad depuis le menu réutilise cette vue : il faut recharger ses données.
watch(squadId, () => {
  squadStore.reset();
  void loadSquadPage();
});

onUnmounted(() => {
  const socket = getSocket();
  socket.off('squad:presence', onPresence);
  socket.off('board:thumbnailUpdated', onThumbnail);
  squadStore.reset();
});

async function createBoard() {
  formError.value = '';
  const title = newBoardTitle.value.trim();
  if (!title) {
    formError.value = 'Le titre est obligatoire';
    return;
  }
  try {
    const board: Board = await api.createBoard(title, squadId.value);
    squadStore.addBoard(board);
    await router.push(`/board/${board.id}`);
  } catch (cause) {
    formError.value = cause instanceof ApiError ? cause.message : 'Création impossible';
  }
}

async function leaveSquad() {
  leaveError.value = '';
  try {
    await api.leaveSquad(squadId.value);
    await router.push('/');
  } catch (cause) {
    leaveError.value = cause instanceof ApiError ? cause.message : 'Impossible de quitter la squad';
    confirmLeave.value = false;
  }
}

async function logout() {
  await auth.logout();
  await router.push('/login');
}
</script>

<template>
  <div class="squad-home">
    <AppHeader :title="squad?.name ?? 'Squad'">
      <template #menu>
        <p class="burger-section">Mes squads</p>
        <button
          v-for="mine in squadStore.mySquads"
          :key="mine.id"
          type="button"
          class="burger-item"
          data-testid="squad-switch"
          :aria-current="mine.id === squadId ? 'true' : undefined"
          @click="router.push(`/squad/${mine.id}`)"
        >
          {{ mine.name }}
        </button>
        <button type="button" class="burger-item" data-testid="menu-onboarding" @click="router.push('/onboarding')">
          Rejoindre ou créer une squad
        </button>
        <button
          v-if="!confirmLeave"
          type="button"
          class="burger-item burger-item--danger"
          data-testid="menu-leave-squad"
          @click.stop="confirmLeave = true"
        >
          Quitter la squad
        </button>
        <button
          v-else
          type="button"
          class="burger-item burger-item--danger"
          data-testid="menu-leave-squad-confirm"
          @click.stop="leaveSquad"
        >
          Confirmer le départ
        </button>
        <button type="button" class="burger-item" data-testid="menu-theme" @click="theme.toggle()">
          {{ theme.effective === 'dark' ? 'Light Mode' : 'Dark Mode' }}
        </button>
        <button type="button" class="burger-item burger-item--danger" data-testid="menu-logout" @click="logout">
          Se déconnecter
        </button>
      </template>
    </AppHeader>

    <main class="squad-home__main">
      <p v-if="leaveError" class="squad-home__error" role="alert">{{ leaveError }}</p>

      <section aria-labelledby="members-title">
        <h2 id="members-title">Membres</h2>
        <ul class="members" data-testid="member-list">
          <li
            v-for="member in squad?.members ?? []"
            :key="member.userId"
            class="members__item"
            data-testid="member"
            :data-online="isMember(member.userId)"
          >
            <UiAvatar
              :src="member.profile?.avatarUrl"
              :name="memberName(member.profile)"
              :online="isMember(member.userId)"
            />
            <span>{{ memberName(member.profile) }}</span>
            <span v-if="member.role === 'admin'" class="members__role">Admin</span>
          </li>
        </ul>
      </section>

      <section aria-labelledby="boards-title" class="boards-section">
        <div class="boards-section__header">
          <h2 id="boards-title">Boards</h2>
          <UiButton data-testid="create-board-button" @click="showCreate = true">Créer un board</UiButton>
        </div>

        <p v-if="squadStore.boards.length === 0" class="boards-section__empty">
          Aucun board pour le moment : créez le premier !
        </p>
        <ul v-else class="boards" data-testid="board-list">
          <li v-for="board in squadStore.boards" :key="board.id" class="boards__item">
            <router-link class="board-card" :to="`/board/${board.id}`" data-testid="board-card" :data-board-id="board.id">
              <div class="board-card__thumb">
                <img
                  v-if="board.thumbnailUrl"
                  :src="board.thumbnailUrl"
                  :alt="`Aperçu du board ${board.title}`"
                  loading="lazy"
                  data-testid="board-thumbnail"
                />
                <span v-else class="board-card__placeholder" data-testid="board-thumbnail-placeholder" aria-hidden="true">▦</span>
              </div>
              <div class="board-card__body">
                <strong>{{ board.title }}</strong>
                <span class="board-card__date">{{ formatDate(board.createdAt) }}</span>
                <span
                  v-if="(squadStore.boardViewers[board.id] ?? 0) > 0"
                  class="board-card__presence"
                  data-testid="board-presence"
                >
                  ● {{ squadStore.boardViewers[board.id] }} connecté(s)
                </span>
              </div>
            </router-link>
          </li>
        </ul>
      </section>
    </main>

    <UiModal v-if="showCreate" title="Nouveau board" @close="showCreate = false">
      <form data-testid="create-board-form" @submit.prevent="createBoard">
        <label for="board-title">Titre du board</label>
        <input
          id="board-title"
          v-model="newBoardTitle"
          data-testid="board-title-input"
          type="text"
          maxlength="120"
          autofocus
        />
        <p v-if="formError" class="squad-home__error" role="alert">{{ formError }}</p>
        <div class="modal-actions">
          <UiButton type="submit" data-testid="create-board-submit">Créer</UiButton>
        </div>
      </form>
    </UiModal>
  </div>
</template>

<style scoped>
.squad-home {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}
.squad-home__main {
  width: min(1040px, 100%);
  margin: 0 auto;
  padding: var(--space-6) var(--space-4);
  display: grid;
  gap: var(--space-8);
}
.squad-home__error {
  color: var(--color-error);
}
.members {
  list-style: none;
  padding: 0;
  margin: var(--space-3) 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
}
.members__item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.members__role {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}
.boards-section__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.boards-section__empty {
  color: var(--color-text-muted);
}
.boards {
  list-style: none;
  padding: 0;
  margin: var(--space-4) 0 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--space-4);
}
.board-card {
  display: grid;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
  text-decoration: none;
  color: var(--color-text);
  box-shadow: var(--shadow-sm);
}
.board-card__thumb {
  aspect-ratio: 16 / 10;
  background: var(--color-canvas-bg);
  display: grid;
  place-items: center;
}
.board-card__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.board-card__placeholder {
  font-size: 2rem;
  color: var(--color-text-muted);
}
.board-card__body {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-3);
}
.board-card__date {
  font-size: 0.8rem;
  color: var(--color-text-muted);
}
.board-card__presence {
  font-size: 0.8rem;
  color: var(--color-success);
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: var(--space-3);
}
form {
  display: grid;
  gap: var(--space-2);
}
form input {
  font: inherit;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-background);
  color: var(--color-text);
}
</style>
