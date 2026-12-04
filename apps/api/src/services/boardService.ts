import { Types } from 'mongoose';
import type { Board, BoardMode } from '@retro/shared-types';
import { BoardModel } from '../models/board.model';
import { forbidden, notFound } from '../utils/httpError';
import { canChangeMode } from './elementRules';
import { assertMember } from './squadService';
import { toBoard } from './mappers';

export async function createBoard(title: string, squadId: Types.ObjectId, ownerId: string): Promise<Board> {
  await assertMember(squadId, ownerId);
  const doc = await BoardModel.create({ title, squadId, ownerId: new Types.ObjectId(ownerId) });
  return toBoard(doc.toObject());
}

export async function getBoardDoc(boardId: Types.ObjectId) {
  const doc = await BoardModel.findById(boardId).lean();
  if (!doc) throw notFound('Board');
  return doc;
}

export async function getBoard(boardId: Types.ObjectId): Promise<Board> {
  return toBoard(await getBoardDoc(boardId));
}

/** Retourne le board si l'utilisateur est membre de la squad propriétaire ; sinon 403. */
export async function assertBoardAccess(boardId: Types.ObjectId, userId: string): Promise<Board> {
  const board = await getBoard(boardId);
  await assertMember(new Types.ObjectId(board.squadId), userId);
  return board;
}

export async function listSquadBoards(squadId: Types.ObjectId): Promise<Board[]> {
  const docs = await BoardModel.find({ squadId }).sort({ createdAt: -1 }).lean();
  return docs.map(toBoard);
}

export async function setBoardMode(boardId: Types.ObjectId, userId: string, mode: BoardMode): Promise<Board> {
  const current = await getBoard(boardId);
  const rule = canChangeMode(userId, current.ownerId);
  if (!rule.allowed) throw forbidden(rule.reason);
  const doc = await BoardModel.findByIdAndUpdate(boardId, { mode }, { new: true }).lean();
  return toBoard(doc!);
}

export async function setBoardThumbnail(boardId: Types.ObjectId, thumbnailUrl: string): Promise<Board> {
  const doc = await BoardModel.findByIdAndUpdate(boardId, { thumbnailUrl }, { new: true }).lean();
  if (!doc) throw notFound('Board');
  return toBoard(doc);
}
