import { ref } from 'vue';

/** Édition inline d'un bloc de texte : identifiant de l'élément et position de référence du board (tâche 0019). */
export interface TextEdit {
  id: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
  fontColor: string;
  initial: string;
}

export const textEdit = ref<TextEdit | null>(null);
