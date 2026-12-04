import type { ElementType, ShapeType, StampType } from '@retro/shared-types';

/** Valeurs par défaut de chaque type d'élément ; seuls les champs connus sont acceptés. */
const num = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;
const str = (value: unknown, fallback: string): string => (typeof value === 'string' ? value : fallback);

export const DEFAULT_POSTIT_COLOR = '#fff59d';

export function buildElementDoc(type: ElementType, input: Record<string, unknown>, boardId: string, ownerId: string) {
  const base = { boardId, type, ownerId, x: num(input.x, 0), y: num(input.y, 0) };
  switch (type) {
    case 'SHAPE':
      return {
        ...base,
        shapeType: str(input.shapeType, 'rectangle') as ShapeType,
        width: num(input.width, 200),
        height: num(input.height, 120),
        radiusX: num(input.radiusX, 0),
        radiusY: num(input.radiusY, 0),
        points: Array.isArray(input.points) ? input.points.filter((v) => typeof v === 'number') : [],
        fillColor: str(input.fillColor, '#2563eb'),
        fillOpacity: num(input.fillOpacity, 0.3),
        strokeColor: typeof input.strokeColor === 'string' ? input.strokeColor : null,
        strokeWidth: num(input.strokeWidth, 2),
        postitDefaultColor: str(input.postitDefaultColor, ''),
      };
    case 'POSTIT':
      return {
        ...base,
        text: str(input.text, ''),
        isTextVisible: false,
        color: str(input.color, DEFAULT_POSTIT_COLOR),
        width: num(input.width, 200),
        height: num(input.height, 200),
        lockedBy: null,
        reactions: [],
      };
    case 'IMAGE':
      return {
        ...base,
        imageUrl: str(input.imageUrl, ''),
        width: num(input.width, 300),
        height: num(input.height, 200),
      };
    case 'TEXT':
      return {
        ...base,
        content: str(input.content, ''),
        fontSize: num(input.fontSize, 16),
        fontColor: str(input.fontColor, '#1f2937'),
        width: num(input.width, 200),
      };
    case 'STAMP':
      return {
        ...base,
        stampType: str(input.stampType, 'emoji') as StampType,
        value: str(input.value, ''),
        size: num(input.size, 40),
      };
  }
}

/** Champs modifiables par type (`ownerId`, `boardId`, `type`… ne sont jamais modifiables). */
const EDITABLE_FIELDS: Record<ElementType, string[]> = {
  SHAPE: ['x', 'y', 'width', 'height', 'radiusX', 'radiusY', 'points', 'fillColor', 'fillOpacity', 'strokeColor', 'strokeWidth', 'postitDefaultColor'],
  POSTIT: ['x', 'y', 'width', 'height', 'text', 'isTextVisible', 'color'],
  IMAGE: ['x', 'y', 'width', 'height'],
  TEXT: ['x', 'y', 'width', 'content', 'fontSize', 'fontColor'],
  STAMP: [],
};

export function pickEditableChanges(type: ElementType, changes: Record<string, unknown>): Record<string, unknown> {
  const allowed = EDITABLE_FIELDS[type];
  return Object.fromEntries(Object.entries(changes).filter(([key, value]) => allowed.includes(key) && value !== undefined));
}
