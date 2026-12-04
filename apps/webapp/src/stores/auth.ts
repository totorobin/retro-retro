import { ref } from 'vue';
import { defineStore } from 'pinia';
import type { User } from '@retro/shared-types';
import { api } from '../api';
import { disconnectSocket } from '../services/socket';

/** Utilisateur courant (tâche 0002). `null` tant que la session n'est pas valide. */
export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref<User | null>(null);
  const initialized = ref(false);

  async function fetchCurrentUser(): Promise<User | null> {
    const mockUserId = new URLSearchParams(window.location.search).get('mock_user_id');
    try {
      currentUser.value = await api.me(mockUserId);
    } catch {
      currentUser.value = null;
    } finally {
      initialized.value = true;
    }
    return currentUser.value;
  }

  async function logout(): Promise<void> {
    await api.logout();
    currentUser.value = null;
    disconnectSocket();
  }

  return { currentUser, initialized, fetchCurrentUser, logout };
});
