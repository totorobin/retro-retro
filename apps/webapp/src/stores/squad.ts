import { ref } from 'vue';
import { defineStore } from 'pinia';
import type { Board, Squad, SquadPresence } from '@retro/shared-types';
import { api } from '../api';

/** Squad active (page d'accueil), ses boards et sa présence en direct. */
export const useSquadStore = defineStore('squad', () => {
  const mySquads = ref<Squad[]>([]);
  const current = ref<Squad | null>(null);
  const boards = ref<Board[]>([]);
  const onlineUserIds = ref<string[]>([]);
  const boardViewers = ref<Record<string, number>>({});

  async function loadMySquads(): Promise<Squad[]> {
    mySquads.value = await api.mySquads();
    return mySquads.value;
  }

  async function loadSquad(squadId: string): Promise<void> {
    current.value = await api.getSquad(squadId);
    boards.value = await api.squadBoards(squadId);
  }

  function addBoard(board: Board): void {
    boards.value = [board, ...boards.value.filter((b) => b.id !== board.id)];
  }

  function updateBoardThumbnail(boardId: string, thumbnailUrl: string): void {
    boards.value = boards.value.map((b) => (b.id === boardId ? { ...b, thumbnailUrl } : b));
  }

  function applyPresence(presence: SquadPresence): void {
    if (presence.squadId !== current.value?.id) return;
    onlineUserIds.value = presence.onlineUserIds;
    boardViewers.value = presence.boardViewers;
  }

  function reset(): void {
    current.value = null;
    boards.value = [];
    onlineUserIds.value = [];
    boardViewers.value = {};
  }

  return {
    mySquads,
    current,
    boards,
    onlineUserIds,
    boardViewers,
    loadMySquads,
    loadSquad,
    addBoard,
    updateBoardThumbnail,
    applyPresence,
    reset,
  };
});
