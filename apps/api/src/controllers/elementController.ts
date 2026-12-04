import type { Request, Response } from 'express';
import type { ElementType } from '@retro/shared-types';
import { emitToBoard } from '../socket/broadcast';
import { badRequest } from '../utils/httpError';
import { toObjectId } from '../utils/ids';
import { assertBoardAccess } from '../services/boardService';
import { createElement, updateElement } from '../services/elementService';

const ELEMENT_TYPES: ElementType[] = ['SHAPE', 'POSTIT', 'IMAGE', 'TEXT', 'STAMP'];

export async function create(req: Request, res: Response): Promise<void> {
  const boardId = toObjectId(req.params.boardId, 'boardId');
  await assertBoardAccess(boardId, req.user!.id);
  const { type, ...input } = (req.body ?? {}) as Record<string, unknown>;
  if (!ELEMENT_TYPES.includes(type as ElementType)) throw badRequest('Type d\'élément invalide');
  const element = await createElement(boardId, req.user!.id, type as ElementType, input);
  emitToBoard(element.boardId, 'element:create', element);
  res.status(201).json(element);
}

export async function update(req: Request, res: Response): Promise<void> {
  const changes = (req.body?.changes ?? {}) as Record<string, unknown>;
  const element = await updateElement(String(req.params.elementId), req.user!.id, changes);
  emitToBoard(element.boardId, 'element:update', { elementId: element.id, changes: element });
  res.json(element);
}
