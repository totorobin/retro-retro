import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import type { Board, BoardElement, BoardMode, ElementPatch } from '@retro/shared-types';
import { useAuthStore } from './auth';

export type Tool =
  | 'select'
  | 'rectangle'
  | 'circle'
  | 'polygon'
  | 'image'
  | 'text'
  | 'postit'
  | 'laser'
  | 'avatar'
  | 'emoji'
  | 'symbol';

export interface Viewport {
  x: number;
  y: number;
  scale: number;
}

export const MIN_SCALE = 0.1;
export const MAX_SCALE = 5;

/** État du board courant : données, mode, outil actif, sélection et viewport (tâches 0006 à 0008). */
export const useBoardStore = defineStore('board', () => {
  const authStore = useAuthStore();
  const board = ref<Board | null>(null);
  const elements = ref<Record<string, BoardElement>>({});
  const mode = ref<BoardMode>('creation');
  const tool = ref<Tool>('select');
  const selectedId = ref<string | null>(null);
  const viewport = ref<Viewport>({ x: 0, y: 0, scale: 1 });
  const stamp = ref<{ stampType: 'avatar' | 'emoji' | 'symbol'; value: string } | null>(null);
  /** Message discret affiché au participant (ex. verrou refusé, action interdite). */
  const notice = ref<string | null>(null);

  const isOwner = computed(() => board.value !== null && authStore.currentUser?.id === board.value.ownerId);
  const elementList = computed(() => Object.values(elements.value));

  function load(payload: { board: Board; elements: BoardElement[] }): void {
    board.value = payload.board;
    mode.value = payload.board.mode;
    elements.value = Object.fromEntries(payload.elements.map((el) => [el.id, el]));
  }

  function setMode(next: BoardMode): void {
    mode.value = next;
    if (board.value) board.value = { ...board.value, mode: next };
    if (!allowedTools(next).includes(tool.value)) tool.value = 'select';
  }

  function allowedTools(current: BoardMode): Tool[] {
    return current === 'creation'
      ? ['select', 'rectangle', 'circle', 'polygon', 'image', 'text']
      : ['select', 'postit', 'laser', 'avatar', 'emoji', 'symbol'];
  }

  function upsertElement(element: BoardElement): void {
    elements.value = { ...elements.value, [element.id]: element };
  }

  function patchElement(elementId: string, changes: ElementPatch): void {
    const current = elements.value[elementId];
    if (!current) return;
    elements.value = { ...elements.value, [elementId]: { ...current, ...changes } as BoardElement };
  }

  function removeElement(elementId: string): void {
    const { [elementId]: _removed, ...rest } = elements.value;
    elements.value = rest;
    if (selectedId.value === elementId) selectedId.value = null;
  }

  function select(elementId: string | null): void {
    selectedId.value = elementId;
  }

  /** Arme une pastille : le prochain clic sur le board la pose (tâche 0021). */
  function armStamp(stampType: 'avatar' | 'emoji' | 'symbol', value: string): void {
    stamp.value = { stampType, value };
    tool.value = stampType;
  }

  function setTool(next: Tool): void {
    tool.value = tool.value === next ? 'select' : next;
    stamp.value = null;
  }

  /** Zone du board visible dans la fenêtre, en coordonnées du board (indicateur de la mini-map). */
  const viewportRect = computed(() => ({
    x: -viewport.value.x / viewport.value.scale,
    y: -viewport.value.y / viewport.value.scale,
    width: window.innerWidth / viewport.value.scale,
    height: window.innerHeight / viewport.value.scale,
  }));

  function setViewport(next: Partial<Viewport>): void {
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, next.scale ?? viewport.value.scale));
    viewport.value = { x: next.x ?? viewport.value.x, y: next.y ?? viewport.value.y, scale };
  }

  function reset(): void {
    notice.value = null;
    board.value = null;
    elements.value = {};
    selectedId.value = null;
    tool.value = 'select';
    stamp.value = null;
    viewport.value = { x: 0, y: 0, scale: 1 };
  }

  return {
    board,
    elements,
    elementList,
    mode,
    tool,
    stamp,
    notice,
    selectedId,
    viewport,
    viewportRect,
    isOwner,
    load,
    setMode,
    allowedTools,
    upsertElement,
    patchElement,
    removeElement,
    select,
    setTool,
    armStamp,
    setViewport,
    reset,
  };
});
