<script setup lang="ts">
import { computed, ref } from 'vue';
import { UiButton, UiModal } from '@retro/ui';

/** Modale de partage : lien `<origin>/?boardId=<id>` copiable dans le presse-papier (tâche 0009). */
const props = defineProps<{ boardId: string }>();
const emit = defineEmits<{ close: [] }>();

const shareUrl = computed(() => `${window.location.origin}/?boardId=${props.boardId}`);
const copied = ref(false);

async function copy() {
  await navigator.clipboard.writeText(shareUrl.value);
  copied.value = true;
}
</script>

<template>
  <UiModal title="Lien de partage" @close="emit('close')">
    <div data-testid="share-modal" class="share-modal">
      <p>Partagez ce lien pour inviter des participants à rejoindre le board.</p>
      <code class="share-modal__url" data-testid="share-url">{{ shareUrl }}</code>
      <UiButton data-testid="share-copy" @click="copy">{{ copied ? 'Copié !' : 'Copier dans le presse-papier' }}</UiButton>
    </div>
  </UiModal>
</template>

<style scoped>
.share-modal {
  display: grid;
  gap: var(--space-3);
}
.share-modal__url {
  display: block;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--color-background);
  border: 1px solid var(--color-border);
  word-break: break-all;
}
</style>
