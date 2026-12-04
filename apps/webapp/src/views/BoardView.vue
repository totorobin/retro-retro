<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../api';
import { getSocket } from '../services/socket';
import { useBoardStore } from '../stores/board';
import { useThemeStore } from '../stores/theme';
import { useBoardSocket } from '../composables/useBoardSocket';
import { useThumbnail } from '../composables/useThumbnail';
import AppHeader from '../components/AppHeader.vue';
import ModeSwitch from '../components/board/ModeSwitch.vue';
import ShareModal from '../components/board/ShareModal.vue';
import MiniMap from '../components/board/MiniMap.vue';
import BoardCanvas from '../components/board/BoardCanvas.vue';
import ToolbarLeft from '../components/board/ToolbarLeft.vue';
import RevealSwitch from '../components/board/RevealSwitch.vue';
import PropertiesPanel from '../components/board/PropertiesPanel.vue';
import ParticipantList from '../components/board/ParticipantList.vue';
import TimerModal from '../components/board/TimerModal.vue';
import TimerOverlay from '../components/board/TimerOverlay.vue';
import { useTimerStore } from '../stores/timer';
import { usePresenceStore } from '../stores/presence';

/**
 * Tâche 0006 : structure du board — entête (menu burger, titre), zone centrale, connexion Socket.io.
 * Le canevas, la présence et les outils sont complétés par les tâches suivantes.
 */
const route = useRoute();
const router = useRouter();
const boardStore = useBoardStore();
const theme = useThemeStore();
const presenceStore = usePresenceStore();
const loadError = ref('');
const showShare = ref(false);
const canvas = ref<{ captureThumbnail(): string | null } | null>(null);
const thumbnail = useThumbnail(
  () => boardStore.board?.id ?? null,
  () => canvas.value?.captureThumbnail() ?? null,
);
watch(() => boardStore.elements, () => thumbnail.scheduleCapture());
const showTimer = ref(false);
const timerStore = useTimerStore();
const boardId = computed(() => String(route.params.boardId));
useBoardSocket(() => boardId.value);

onMounted(async () => {
  try {
    boardStore.load(await api.getBoard(boardId.value));
  } catch {
    loadError.value = 'Board introuvable ou accès refusé';
    return;
  }
  getSocket().emit('board:join', { boardId: boardId.value });
});

onUnmounted(() => {
  thumbnail.dispose();
  getSocket().emit('board:leave', { boardId: boardId.value });
  boardStore.reset();
  presenceStore.reset();
  timerStore.dispose();
});

async function leaveBoard() {
  const squadId = boardStore.board?.squadId;
  await thumbnail.flush().catch(() => undefined);
  getSocket().emit('board:leave', { boardId: boardId.value });
  await router.push(squadId ? `/squad/${squadId}` : '/');
}
</script>

<template>
  <div class="board-page">
    <AppHeader :title="boardStore.board?.title ?? ''" title-testid="board-title">
      <template #center>
        <ModeSwitch v-if="boardStore.isOwner" />
      </template>
      <template #menu>
        <button type="button" class="burger-item" data-testid="menu-share" @click="showShare = true">
          Générer un lien de partage
        </button>
        <button v-if="boardStore.isOwner" type="button" class="burger-item" data-testid="menu-timer" @click="showTimer = true">
          Créer un timer
        </button>
        <button type="button" class="burger-item" data-testid="menu-leave-board" @click="leaveBoard">
          Quitter le board
        </button>
        <button type="button" class="burger-item" data-testid="menu-theme" @click="theme.toggle()">
          {{ theme.effective === 'dark' ? 'Light Mode' : 'Dark Mode' }}
        </button>
      </template>
    </AppHeader>

    <main class="board-page__main">
      <p v-if="loadError" role="alert" class="board-page__error">{{ loadError }}</p>
      <p v-if="boardStore.notice" class="board-page__notice" data-testid="board-notice" role="status" @click="boardStore.notice = null">
        {{ boardStore.notice }}
      </p>
      <template v-else>
        <BoardCanvas ref="canvas" />
        <ToolbarLeft />
        <RevealSwitch />
        <PropertiesPanel />
        <ParticipantList />
        <MiniMap />
        <TimerOverlay />
      </template>
    </main>

    <TimerModal v-if="showTimer" @close="showTimer = false" />
    <ShareModal v-if="showShare" :board-id="boardId" @close="showShare = false" />
  </div>
</template>

<style scoped>
.board-page {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.board-page__main {
  flex: 1;
  position: relative;
  overflow: hidden;
}
.board-canvas {
  position: absolute;
  inset: 0;
  background: var(--color-canvas-bg);
}
.board-page__notice {
  position: absolute;
  top: var(--space-4);
  left: 50%;
  transform: translateX(-50%);
  background: var(--color-surface);
  border: 1px solid var(--color-warning);
  color: var(--color-warning);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-pill);
  z-index: 20;
}
.board-page__error {
  padding: var(--space-4);
  color: var(--color-error);
}
</style>
