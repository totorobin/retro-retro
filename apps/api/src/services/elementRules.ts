import type { BoardElement, BoardMode, ElementType } from '@retro/shared-types';

/** Types d'éléments créables selon le mode du board (docs/project/board.md). */
const TYPES_BY_MODE: Record<BoardMode, ElementType[]> = {
  creation: ['SHAPE', 'IMAGE', 'TEXT'],
  presentation: ['POSTIT', 'STAMP'],
};

/** Champs réservés au créateur d'un post-it. */
const AUTHOR_ONLY_POSTIT_FIELDS = ['text', 'isTextVisible', 'color'];

export interface RuleContext {
  element: BoardElement & { lockedBy?: string | null };
  userId: string;
  boardOwnerId: string;
  mode: BoardMode;
}

export interface RuleResult {
  allowed: boolean;
  reason?: string;
}

const allow = (): RuleResult => ({ allowed: true });
const deny = (reason: string): RuleResult => ({ allowed: false, reason });

export function canCreateInMode(type: ElementType, mode: BoardMode): boolean {
  return TYPES_BY_MODE[mode].includes(type);
}

export function canLock(element: BoardElement & { lockedBy?: string | null }, userId: string): RuleResult {
  if (element.type !== 'POSTIT') return deny('Seuls les post-its peuvent être verrouillés');
  const holder = element.lockedBy ?? null;
  return holder === null || holder === userId ? allow() : deny('Élément verrouillé par un autre utilisateur');
}

export function canUpdate(ctx: RuleContext, changedKeys: string[]): RuleResult {
  const { element, userId, mode } = ctx;
  if (element.type === 'STAMP') return deny('Les pastilles ne sont pas modifiables');
  if (element.type !== 'POSTIT') {
    return mode === 'creation' ? allow() : deny('Éléments de création non modifiables en mode Présentation');
  }
  if (mode !== 'presentation') return deny('Post-its modifiables uniquement en mode Présentation');
  const holder = element.lockedBy ?? null;
  if (holder !== null && holder !== userId) return deny('Élément verrouillé par un autre utilisateur');
  const touchesAuthorFields = changedKeys.some((key) => AUTHOR_ONLY_POSTIT_FIELDS.includes(key));
  if (touchesAuthorFields && element.ownerId !== userId) return deny('Seul le créateur peut modifier ce post-it');
  return allow();
}

export function canDelete(ctx: RuleContext): RuleResult {
  const isAuthor = ctx.element.ownerId === ctx.userId;
  const isOwner = ctx.boardOwnerId === ctx.userId;
  if (ctx.element.type === 'POSTIT') {
    return isAuthor || isOwner ? allow() : deny('Suppression réservée au créateur et au propriétaire');
  }
  return isAuthor || isOwner ? allow() : deny('Suppression non autorisée');
}

export function canReact(element: BoardElement): RuleResult {
  return element.type === 'POSTIT' ? allow() : deny('Réactions possibles uniquement sur les post-its');
}

/** Seul le propriétaire du board peut changer son mode (ADR / docs board). */
export function canChangeMode(userId: string, boardOwnerId: string): RuleResult {
  return userId === boardOwnerId ? allow() : deny('Seul le propriétaire peut changer le mode');
}
