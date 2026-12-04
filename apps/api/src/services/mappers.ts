import type { Board, BoardElement, PublicUser, Squad, User } from '@retro/shared-types';
import type { BoardDoc } from '../models/board.model';
import type { BoardElementDoc } from '../models/boardElement.model';
import type { UserDoc } from '../models/user.model';

type WithId<T> = T & { _id: { toString(): string } };

/** Forme minimale d'une squad Mongoose : évite de dépendre des types générés des sous-documents. */
interface SquadLike {
  _id: { toString(): string };
  name: string;
  adminId: unknown;
  members?: { userId: unknown; role?: 'admin' | 'member'; joinedAt?: Date }[];
}

const iso = (value: Date | undefined) => (value ?? new Date()).toISOString();
const str = (value: unknown) => (value == null ? null : String(value));

export function toUser(doc: WithId<UserDoc>): User {
  return {
    id: doc._id.toString(),
    email: doc.email,
    firstName: doc.firstName ?? '',
    lastName: doc.lastName ?? '',
    avatarUrl: doc.avatarUrl ?? null,
  };
}

export function toPublicUser(user: User | PublicUser): PublicUser {
  return { id: user.id, firstName: user.firstName, lastName: user.lastName, avatarUrl: user.avatarUrl };
}

export function toSquad(doc: SquadLike): Squad {
  return {
    id: doc._id.toString(),
    name: doc.name,
    adminId: String(doc.adminId),
    members: (doc.members ?? []).map((m) => ({
      userId: String(m.userId),
      role: m.role ?? 'member',
      joinedAt: iso(m.joinedAt),
      profile: null,
    })),
  };
}

export function toBoard(doc: WithId<BoardDoc> & { createdAt?: Date; updatedAt?: Date }): Board {
  return {
    id: doc._id.toString(),
    title: doc.title,
    squadId: String(doc.squadId),
    ownerId: String(doc.ownerId),
    mode: doc.mode ?? 'creation',
    thumbnailUrl: doc.thumbnailUrl ?? null,
    createdAt: iso(doc.createdAt),
    updatedAt: iso(doc.updatedAt),
  };
}

/** Ne renvoie que les champs pertinents selon le type de l'élément. */
export function toBoardElement(doc: WithId<BoardElementDoc> & { createdAt?: Date; updatedAt?: Date }): BoardElement {
  const base = {
    id: doc._id.toString(),
    boardId: String(doc.boardId),
    ownerId: String(doc.ownerId),
    x: doc.x ?? 0,
    y: doc.y ?? 0,
    createdAt: iso(doc.createdAt),
    updatedAt: iso(doc.updatedAt),
  };
  switch (doc.type) {
    case 'SHAPE':
      return {
        ...base,
        type: 'SHAPE',
        shapeType: doc.shapeType ?? 'rectangle',
        width: doc.width ?? 0,
        height: doc.height ?? 0,
        radiusX: doc.radiusX ?? 0,
        radiusY: doc.radiusY ?? 0,
        points: doc.points ?? [],
        fillColor: doc.fillColor ?? '#2563eb',
        fillOpacity: doc.fillOpacity ?? 1,
        strokeColor: str(doc.strokeColor),
        strokeWidth: doc.strokeWidth ?? 0,
        postitDefaultColor: doc.postitDefaultColor ?? '',
      };
    case 'POSTIT':
      return {
        ...base,
        type: 'POSTIT',
        text: doc.text ?? '',
        isTextVisible: doc.isTextVisible ?? false,
        color: doc.color ?? '',
        width: doc.width ?? 200,
        height: doc.height ?? 200,
        lockedBy: str(doc.lockedBy),
        reactions: (doc.reactions ?? []).map((r) => ({ emoji: r.emoji, userIds: r.userIds.map(String) })),
      };
    case 'IMAGE':
      return { ...base, type: 'IMAGE', imageUrl: doc.imageUrl ?? '', width: doc.width ?? 0, height: doc.height ?? 0 };
    case 'TEXT':
      return {
        ...base,
        type: 'TEXT',
        content: doc.content ?? '',
        fontSize: doc.fontSize ?? 16,
        fontColor: doc.fontColor ?? '',
        width: doc.width ?? 200,
      };
    case 'STAMP':
      return {
        ...base,
        type: 'STAMP',
        stampType: doc.stampType ?? 'emoji',
        value: doc.value ?? '',
        size: doc.size ?? 40,
      };
  }
}
