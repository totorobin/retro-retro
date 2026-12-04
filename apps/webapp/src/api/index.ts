import { request } from '../services/http';
import type { Board, BoardElement, Squad, User } from '@retro/shared-types';

/** Appels REST de l'application (contrats définis dans apps/api/src/routes). */
export const api = {
  me: (mockUserId?: string | null) =>
    request<User>(`/api/me${mockUserId ? `?mock_user_id=${encodeURIComponent(mockUserId)}` : ''}`),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),
  mySquads: () => request<Squad[]>('/api/users/me/squads'),
  createSquad: (name: string) => request<Squad>('/api/squads', { method: 'POST', json: { name } }),
  getSquad: (squadId: string) => request<Squad>(`/api/squads/${squadId}`),
  joinSquad: (squadId: string) => request<Squad>(`/api/squads/${squadId}/join`, { method: 'POST' }),
  leaveSquad: (squadId: string) => request<void>(`/api/squads/${squadId}/members/me`, { method: 'DELETE' }),
  squadBoards: (squadId: string) => request<Board[]>(`/api/squads/${squadId}/boards`),
  createBoard: (title: string, squadId: string) =>
    request<Board>('/api/boards', { method: 'POST', json: { title, squadId } }),
  joinBoard: (boardId: string) =>
    request<{ squadId: string; boardId: string }>(`/api/boards/${boardId}/join`, { method: 'POST' }),
  getBoard: (boardId: string) => request<{ board: Board; elements: BoardElement[] }>(`/api/boards/${boardId}`),
  setMode: (boardId: string, mode: Board['mode']) =>
    request<Board>(`/api/boards/${boardId}/mode`, { method: 'PATCH', json: { mode } }),
  uploadThumbnail: (boardId: string, dataUrl: string) =>
    request<Board>(`/api/boards/${boardId}/thumbnail`, { method: 'POST', json: { dataUrl } }),
  createElement: (boardId: string, element: Record<string, unknown>) =>
    request<BoardElement>(`/api/boards/${boardId}/elements`, { method: 'POST', json: element }),
  updateElement: (elementId: string, changes: Record<string, unknown>) =>
    request<BoardElement>(`/api/elements/${elementId}`, { method: 'PATCH', json: { changes } }),
  uploadImage: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<{ url: string }>('/api/upload', { method: 'POST', body: form });
  },
};
