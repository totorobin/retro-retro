import { describe, expect, it } from 'vitest';
import type { BoardElement, PostitElement, ShapeElement } from '@retro/shared-types';
import { canCreateInMode, canDelete, canLock, canUpdate } from '../src/services/elementRules';

const base = { boardId: 'b1', ownerId: 'alice', x: 0, y: 0, createdAt: '', updatedAt: '' };

const postit = (overrides: Partial<PostitElement> = {}): BoardElement => ({
  ...base,
  id: 'p1',
  type: 'POSTIT',
  text: 'idée',
  isTextVisible: false,
  color: '#fff',
  width: 200,
  height: 200,
  lockedBy: null,
  reactions: [],
  ...overrides,
});

const shape = (): BoardElement =>
  ({
    ...base,
    id: 's1',
    type: 'SHAPE',
    shapeType: 'rectangle',
    width: 100,
    height: 100,
    radiusX: 0,
    radiusY: 0,
    points: [],
    fillColor: '#00f',
    fillOpacity: 0.5,
    strokeColor: null,
    strokeWidth: 0,
    postitDefaultColor: '#ff0',
  }) as ShapeElement;

describe('canCreateInMode', () => {
  it('autorise les formes en mode Création et les post-its en mode Présentation', () => {
    expect(canCreateInMode('SHAPE', 'creation')).toBe(true);
    expect(canCreateInMode('POSTIT', 'presentation')).toBe(true);
  });

  it('refuse les post-its en mode Création et les formes en mode Présentation', () => {
    expect(canCreateInMode('POSTIT', 'creation')).toBe(false);
    expect(canCreateInMode('SHAPE', 'presentation')).toBe(false);
  });
});

describe('canUpdate', () => {
  it('refuse toute modification des éléments de création en mode Présentation', () => {
    const result = canUpdate(
      { element: shape(), userId: 'bob', boardOwnerId: 'alice', mode: 'presentation' },
      ['x'],
    );
    expect(result.allowed).toBe(false);
  });

  it('autorise la modification du texte d\'un post-it uniquement à son créateur', () => {
    const ctx = { element: postit(), boardOwnerId: 'alice', mode: 'presentation' as const };
    expect(canUpdate({ ...ctx, userId: 'alice' }, ['text']).allowed).toBe(true);
    expect(canUpdate({ ...ctx, userId: 'bob' }, ['text']).allowed).toBe(false);
  });

  it('autorise le déplacement d\'un post-it par un autre participant', () => {
    const result = canUpdate(
      { element: postit(), userId: 'bob', boardOwnerId: 'alice', mode: 'presentation' },
      ['x', 'y'],
    );
    expect(result.allowed).toBe(true);
  });

  it('refuse la modification d\'un post-it verrouillé par un autre utilisateur', () => {
    const result = canUpdate(
      {
        element: postit({ lockedBy: 'alice' }),
        userId: 'bob',
        boardOwnerId: 'alice',
        mode: 'presentation',
      },
      ['x'],
    );
    expect(result.allowed).toBe(false);
  });

  it('ne modifie jamais une pastille', () => {
    const stamp = { ...base, id: 't', type: 'STAMP', stampType: 'emoji', value: '👍', size: 40 } as BoardElement;
    expect(
      canUpdate({ element: stamp, userId: 'alice', boardOwnerId: 'alice', mode: 'presentation' }, ['x']).allowed,
    ).toBe(false);
  });
});

describe('canLock', () => {
  it('verrouille un post-it libre et refuse un post-it déjà verrouillé par un autre', () => {
    expect(canLock(postit(), 'bob').allowed).toBe(true);
    expect(canLock(postit({ lockedBy: 'alice' }), 'bob').allowed).toBe(false);
    expect(canLock(postit({ lockedBy: 'bob' }), 'bob').allowed).toBe(true);
  });

  it('refuse le verrouillage d\'un élément qui n\'est pas un post-it', () => {
    expect(canLock(shape(), 'bob').allowed).toBe(false);
  });
});

describe('canDelete', () => {
  it('autorise le créateur et le propriétaire du board à supprimer un post-it', () => {
    expect(canDelete({ element: postit(), userId: 'alice', boardOwnerId: 'carol', mode: 'presentation' }).allowed).toBe(true);
    expect(canDelete({ element: postit(), userId: 'carol', boardOwnerId: 'carol', mode: 'presentation' }).allowed).toBe(true);
    expect(canDelete({ element: postit(), userId: 'bob', boardOwnerId: 'carol', mode: 'presentation' }).allowed).toBe(false);
  });
});
