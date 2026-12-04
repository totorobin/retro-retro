import { onMounted, onUnmounted } from 'vue';
import type { BoardElement, BoardMode, Cursor, ElementPatch, PublicUser, Reaction } from '@retro/shared-types';
import { usePresenceStore } from '../stores/presence';
import { useTimerStore } from '../stores/timer';
import type { TimerState } from '@retro/shared-types';
import { appendPoints, endStroke } from './laserStrokes';
import { getSocket } from '../services/socket';
import { useBoardStore } from '../stores/board';

/**
 * Écoute les événements temps réel du board et les répercute dans les stores.
 * Chaque tâche ajoute ici ses listeners (mode, éléments, présence, timer…).
 */
export function useBoardSocket(boardId: () => string) {
  const boardStore = useBoardStore();
  const presence = usePresenceStore();
  const timerStore = useTimerStore();
  const onTimerState = (payload: { boardId: string; timer: TimerState | null }) => {
    if (payload.boardId === boardId()) timerStore.handleState(payload.timer);
  };

  const onModeChanged = (payload: { boardId: string; mode: BoardMode }) => {
    if (payload.boardId === boardId()) boardStore.setMode(payload.mode);
  };

  const onElementCreate = (element: BoardElement) => {
    if (element.boardId === boardId()) boardStore.upsertElement(element);
  };
  const onElementUpdate = (payload: { elementId: string; changes: ElementPatch }) => {
    boardStore.patchElement(payload.elementId, payload.changes);
  };
  const onElementDelete = (payload: { elementId: string }) => {
    boardStore.removeElement(payload.elementId);
  };

  const onParticipants = (payload: { boardId: string; participants: PublicUser[] }) => {
    if (payload.boardId === boardId()) presence.setParticipants(payload.participants);
  };
  const onUserJoined = (payload: { boardId: string; user: PublicUser }) => {
    if (payload.boardId === boardId()) presence.userJoined(payload.user);
  };
  const onUserLeft = (payload: { boardId: string; userId: string }) => {
    if (payload.boardId === boardId()) presence.userLeft(payload.userId);
  };
  const onCursor = (payload: Cursor & { boardId: string }) => {
    if (payload.boardId === boardId()) presence.moveCursor(payload);
  };

  const onLaserDraw = (payload: { boardId: string; userId: string; points: number[] }) => {
    if (payload.boardId === boardId()) appendPoints(payload.userId, payload.points);
  };
  const onLaserEnd = (payload: { userId: string; timestamp: number }) => {
    endStroke(payload.userId, payload.timestamp);
  };

  const onReactions = (payload: { elementId: string; reactions: Reaction[] }) => {
    boardStore.patchElement(payload.elementId, { reactions: payload.reactions } as ElementPatch);
  };
  const onRevealed = (payload: { userId: string }) => {
    for (const el of boardStore.elementList) {
      if (el.type === 'POSTIT' && el.ownerId === payload.userId) {
        boardStore.patchElement(el.id, { isTextVisible: true } as ElementPatch);
      }
    }
  };
  const onActionError = (payload: { message: string }) => {
    boardStore.notice = payload.message;
  };

  onMounted(() => {
    const socket = getSocket();
    socket.on('element:reactions', onReactions);
    socket.on('postits:revealed', onRevealed);
    socket.on('error:action', onActionError);
    socket.on('timer:state', onTimerState);
    socket.on('laser:draw', onLaserDraw);
    socket.on('laser:end', onLaserEnd);
    socket.on('board:participants', onParticipants);
    socket.on('board:userJoined', onUserJoined);
    socket.on('board:userLeft', onUserLeft);
    socket.on('cursor:update', onCursor);
    socket.on('board:modeChanged', onModeChanged);
    socket.on('element:create', onElementCreate);
    socket.on('element:update', onElementUpdate);
    socket.on('element:delete', onElementDelete);
  });

  onUnmounted(() => {
    const socket = getSocket();
    socket.off('element:reactions', onReactions);
    socket.off('postits:revealed', onRevealed);
    socket.off('error:action', onActionError);
    socket.off('timer:state', onTimerState);
    socket.off('laser:draw', onLaserDraw);
    socket.off('laser:end', onLaserEnd);
    socket.off('board:participants', onParticipants);
    socket.off('board:userJoined', onUserJoined);
    socket.off('board:userLeft', onUserLeft);
    socket.off('cursor:update', onCursor);
    socket.off('board:modeChanged', onModeChanged);
    socket.off('element:create', onElementCreate);
    socket.off('element:update', onElementUpdate);
    socket.off('element:delete', onElementDelete);
  });
}
