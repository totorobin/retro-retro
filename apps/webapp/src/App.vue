<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

function onUnauthorized() {
  void router.push('/login');
}

onMounted(() => window.addEventListener('retro:unauthorized', onUnauthorized));
onUnmounted(() => window.removeEventListener('retro:unauthorized', onUnauthorized));
</script>

<template>
  <RouterView />
</template>
