import { Types } from 'mongoose';
import type { BoardElement, ElementType, Reaction } from '@retro/shared-types';
import { findZoneColorAt } from '@retro/shared-types';
import { BoardElementModel, type BoardElementDoc } from '../models/boardElement.model';
import { badRequest, forbidden, notFound } from '../utils/httpError';
import { getBoardDoc } from './boardService';
import { canCreateInMode, canDelete, canReact, canUpdate } from './elementRules';
import { buildElementDoc, pickEditableChanges } from './elementFactory';
import { toBoardElement } from './mappers';

type ElementDocWithId = BoardElementDoc & { _id: Types.ObjectId; createdAt?: Date; updatedAt?: Date };

export async function listBoardElements(boardId: Types.ObjectId): Promise<BoardElement[]> {
  const docs = await BoardElementModel.find({ boardId }).sort({ createdAt: 1 }).lean();
  return docs.map((doc) => toBoardElement(doc as unknown as ElementDocWithId));
}

async function loadElement(elementId: string): Promise<ElementDocWithId> {
  if (!Types.ObjectId.isValid(elementId)) throw badRequest('Identifiant d\'élément invalide');
  const doc = await BoardElementModel.findById(elementId).lean();
  if (!doc) throw notFound('Élément');
  return doc as unknown as ElementDocWithId;
}

export async function createElement(
  boardId: Types.ObjectId,
  userId: string,
  type: ElementType,
  input: Record<string, unknown>,
): Promise<BoardElement> {
  const board = await getBoardDoc(boardId);
  if (!canCreateInMode(type, board.mode)) {
    throw forbidden(`Création de ${type} impossible en mode ${board.mode}`);
  }
  const doc: Record<string, unknown> = buildElementDoc(type, input, String(boardId), userId);
  if (type === 'POSTIT' && input.color === undefined) {
    const zoneColor = findZoneColorAt(await listBoardElements(boardId), doc.x as number, doc.y as number);
    if (zoneColor) doc.color = zoneColor;
  }
  const created = await BoardElementModel.create(doc);
  return toBoardElement(created.toObject() as unknown as ElementDocWithId);
}

export async function updateElement(
  elementId: string,
  userId: string,
  changes: Record<string, unknown>,
): Promise<BoardElement> {
  const doc = await loadElement(elementId);
  const board = await getBoardDoc(doc.boardId);
  const element = toBoardElement(doc);
  const rule = canUpdate(
    { element, userId, boardOwnerId: String(board.ownerId), mode: board.mode },
    Object.keys(changes),
  );
  if (!rule.allowed) throw forbidden(rule.reason);
  const picked = pickEditableChanges(doc.type, changes);
  if (Object.keys(picked).length === 0) return element;
  const updated = await BoardElementModel.findByIdAndUpdate(elementId, { $set: picked }, { new: true }).lean();
  return toBoardElement(updated as unknown as ElementDocWithId);
}

/** Supprime un élément et renvoie l'identifiant du board concerné. */
export async function deleteElement(elementId: string, userId: string): Promise<string> {
  const doc = await loadElement(elementId);
  const board = await getBoardDoc(doc.boardId);
  const rule = canDelete({
    element: toBoardElement(doc),
    userId,
    boardOwnerId: String(board.ownerId),
    mode: board.mode,
  });
  if (!rule.allowed) throw forbidden(rule.reason);
  await BoardElementModel.deleteOne({ _id: doc._id });
  return String(doc.boardId);
}

/** Ajoute ou retire (bascule) la réaction de l'utilisateur sur un post-it. */
export async function toggleReaction(elementId: string, userId: string, emoji: string): Promise<Reaction[]> {
  const doc = await loadElement(elementId);
  const rule = canReact(toBoardElement(doc));
  if (!rule.allowed) throw forbidden(rule.reason);
  if (!emoji || emoji.length > 16) throw badRequest('Réaction invalide');

  const reactions = (doc.reactions ?? []).map((r) => ({ emoji: r.emoji, userIds: r.userIds.map(String) }));
  const existing = reactions.find((r) => r.emoji === emoji);
  if (existing?.userIds.includes(userId)) {
    existing.userIds = existing.userIds.filter((id) => id !== userId);
  } else if (existing) {
    existing.userIds.push(userId);
  } else {
    reactions.push({ emoji, userIds: [userId] });
  }
  const kept = reactions.filter((r) => r.userIds.length > 0);
  await BoardElementModel.updateOne({ _id: doc._id }, { $set: { reactions: kept } });
  return kept;
}

/** Rend visibles tous les post-its de l'auteur (mode Présentation uniquement). */
export async function revealAllPostits(boardId: Types.ObjectId, userId: string): Promise<void> {
  const board = await getBoardDoc(boardId);
  if (board.mode !== 'presentation') throw forbidden('Dévoilement possible uniquement en mode Présentation');
  await BoardElementModel.updateMany({ boardId, type: 'POSTIT', ownerId: userId }, { $set: { isTextVisible: true } });
}
