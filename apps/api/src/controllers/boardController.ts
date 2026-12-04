import type { Request, Response } from 'express';
import type { BoardMode } from '@retro/shared-types';
import { emitToBoard, emitToSquad } from '../socket/broadcast';
import { badRequest } from '../utils/httpError';
import { toObjectId } from '../utils/ids';
import { assertMember, joinSquad } from '../services/squadService';
import {
  assertBoardAccess,
  createBoard,
  getBoard,
  setBoardMode,
  setBoardThumbnail,
} from '../services/boardService';
import { listBoardElements } from '../services/elementService';
import { saveThumbnail } from '../services/uploadService';

const BOARD_MODES: BoardMode[] = ['creation', 'presentation'];

export async function create(req: Request, res: Response): Promise<void> {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (!title) throw badRequest('Le titre du board est obligatoire');
  const squadId = toObjectId(req.body?.squadId, 'squadId');
  await assertMember(squadId, req.user!.id);
  res.status(201).json(await createBoard(title.slice(0, 120), squadId, req.user!.id));
}

export async function show(req: Request, res: Response): Promise<void> {
  const boardId = toObjectId(req.params.boardId, 'boardId');
  const board = await assertBoardAccess(boardId, req.user!.id);
  res.json({ board, elements: await listBoardElements(boardId) });
}

/** Rejoint automatiquement la squad propriétaire du board (lien de partage, tâches 0005 et 0009). */
export async function join(req: Request, res: Response): Promise<void> {
  const boardId = toObjectId(req.params.boardId, 'boardId');
  const board = await getBoard(boardId);
  await joinSquad(toObjectId(board.squadId, 'squadId'), req.user!.id);
  res.json({ squadId: board.squadId, boardId: board.id });
}

export async function changeMode(req: Request, res: Response): Promise<void> {
  const boardId = toObjectId(req.params.boardId, 'boardId');
  const mode = req.body?.mode as BoardMode;
  if (!BOARD_MODES.includes(mode)) throw badRequest('Mode invalide');
  const board = await setBoardMode(boardId, req.user!.id, mode);
  emitToBoard(board.id, 'board:modeChanged', { boardId: board.id, mode: board.mode });
  res.json(board);
}

export async function thumbnail(req: Request, res: Response): Promise<void> {
  const boardId = toObjectId(req.params.boardId, 'boardId');
  const current = await assertBoardAccess(boardId, req.user!.id);
  const url = await saveThumbnail(current.id, String(req.body?.dataUrl ?? ''));
  const board = await setBoardThumbnail(boardId, url);
  emitToSquad(board.squadId, 'board:thumbnailUpdated', { boardId: board.id, thumbnailUrl: url });
  res.json(board);
}
