import { ref } from 'vue';
import { defineStore } from 'pinia';
import type { Cursor, PublicUser } from '@retro/shared-types';

export interface Participant extends PublicUser {
  online: boolean;
}

/** Participants du board (en ligne ou grisés), curseurs distants et utilisateur mis en évidence. */
export const usePresenceStore = defineStore('presence', () => {
  const participants = ref<Participant[]>([]);
  const cursors = ref<Record<string, Cursor>>({});
  const highlightedUserId = ref<string | null>(null);

  function setParticipants(list: PublicUser[]): void {
    const online = new Set(list.map((u) => u.id));
    const known = participants.value.filter((p) => !online.has(p.id)).map((p) => ({ ...p, online: false }));
    participants.value = [...list.map((u) => ({ ...u, online: true })), ...known];
  }

  function userJoined(user: PublicUser): void {
    const others = participants.value.filter((p) => p.id !== user.id);
    participants.value = [...others, { ...user, online: true }];
  }

  function userLeft(userId: string): void {
    participants.value = participants.value.map((p) => (p.id === userId ? { ...p, online: false } : p));
    const { [userId]: _removed, ...rest } = cursors.value;
    cursors.value = rest;
  }

  function setCursorsCount(): number {
    return Object.keys(cursors.value).length;
  }

  function moveCursor(cursor: Cursor): void {
    cursors.value = { ...cursors.value, [cursor.userId]: cursor };
  }

  function toggleHighlight(userId: string): void {
    highlightedUserId.value = highlightedUserId.value === userId ? null : userId;
  }

  function reset(): void {
    participants.value = [];
    cursors.value = {};
    highlightedUserId.value = null;
  }

  return {
    participants,
    cursors,
    highlightedUserId,
    setParticipants,
    userJoined,
    userLeft,
    moveCursor,
    setCursorsCount,
    toggleHighlight,
    reset,
  };
});
