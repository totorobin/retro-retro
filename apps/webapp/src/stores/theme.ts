import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

export type ThemeChoice = 'light' | 'dark' | 'auto';

const STORAGE_KEY = 'retro-theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

function readStoredChoice(): ThemeChoice {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'auto';
  } catch {
    return 'auto';
  }
}

function writeStoredChoice(choice: ThemeChoice): void {
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Stockage indisponible (navigation privée) : le thème reste actif pour la session.
  }
}

/** Thème clair / sombre. `auto` suit la préférence du navigateur (tâche 0003). */
export const useThemeStore = defineStore('theme', () => {
  const choice = ref<ThemeChoice>(readStoredChoice());
  const systemDark = ref(typeof matchMedia === 'function' && matchMedia(DARK_QUERY).matches);

  const effective = computed<'light' | 'dark'>(() => {
    if (choice.value === 'auto') return systemDark.value ? 'dark' : 'light';
    return choice.value;
  });

  function apply(): void {
    if (choice.value === 'auto') {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = choice.value;
    }
  }

  function setChoice(next: ThemeChoice): void {
    choice.value = next;
    writeStoredChoice(next);
    apply();
  }

  function init(): void {
    apply();
    if (typeof matchMedia === 'function') {
      matchMedia(DARK_QUERY).addEventListener('change', (event) => {
        systemDark.value = event.matches;
      });
    }
  }

  /** Bascule explicitement entre clair et sombre (menu burger). */
  function toggle(): void {
    setChoice(effective.value === 'dark' ? 'light' : 'dark');
  }

  /** Revient à la préférence du navigateur. */
  function setAuto(): void {
    setChoice('auto');
  }

  return { choice, effective, init, toggle, setAuto, setChoice };
});
