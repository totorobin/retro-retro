<script setup lang="ts">
import { computed } from 'vue';
import { EMOJIS, SYMBOLS } from '../../composables/stampsData';
import { usePresenceStore } from '../../stores/presence';
import { useBoardStore } from '../../stores/board';

/** Popup de choix d'une pastille : avatars des connectés, smileys ou symboles (tâche 0021). */
const props = defineProps<{ kind: 'avatar' | 'emoji' | 'symbol' }>();
const emit = defineEmits<{ close: [] }>();
const presence = usePresenceStore();
const boardStore = useBoardStore();

const avatars = computed(() => presence.participants.filter((p) => p.online));

function pick(stampType: 'avatar' | 'emoji' | 'symbol', value: string) {
  boardStore.armStamp(stampType, value);
  emit('close');
}

function initials(first: string, last: string) {
  return `${first[0] ?? ''}${last[0] ?? ''}`.toUpperCase();
}
</script>

<template>
  <div class="stamp-popup" data-testid="stamp-popup" role="dialog" :aria-label="props.kind">
    <div v-if="props.kind === 'avatar'" class="stamp-popup__grid" data-testid="popup-avatars">
      <button
        v-for="p in avatars"
        :key="p.id"
        type="button"
        class="stamp-popup__avatar"
        data-testid="avatar-option"
        :data-user-id="p.id"
        @click="pick('avatar', p.avatarUrl ?? `name:${p.firstName} ${p.lastName}`)"
      >
        <span class="stamp-popup__circle" :style="p.avatarUrl ? { backgroundImage: `url(${p.avatarUrl})` } : undefined">
          <template v-if="!p.avatarUrl">{{ initials(p.firstName, p.lastName) }}</template>
        </span>
        <span>{{ p.firstName }}</span>
      </button>
    </div>
    <div v-else-if="props.kind === 'emoji'" class="stamp-popup__grid" data-testid="popup-emojis">
      <button v-for="e in EMOJIS" :key="e" type="button" data-testid="emoji-option" :data-emoji="e" @click="pick('emoji', e)">{{ e }}</button>
    </div>
    <div v-else class="stamp-popup__grid" data-testid="popup-symbols">
      <button v-for="s in SYMBOLS" :key="s" type="button" data-testid="symbol-option" :data-symbol="s" @click="pick('symbol', s)">{{ s }}</button>
    </div>
  </div>
</template>

<style scoped>
.stamp-popup {
  position: absolute;
  left: 72px;
  top: 50%;
  transform: translateY(-50%);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  padding: var(--space-2);
  max-width: 320px;
  z-index: 12;
}
.stamp-popup__grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: var(--space-1);
}
.stamp-popup__grid button {
  font-size: 1.25rem;
  background: none;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  padding: var(--space-1);
  cursor: pointer;
  color: var(--color-text);
}
.stamp-popup__grid button:hover {
  border-color: var(--color-primary);
}
.stamp-popup__avatar {
  display: grid !important;
  justify-items: center;
  font-size: 0.7rem !important;
}
.stamp-popup__circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--color-primary);
  color: var(--color-on-primary);
  display: grid;
  place-items: center;
  background-size: cover;
  font-weight: 700;
}
</style>
