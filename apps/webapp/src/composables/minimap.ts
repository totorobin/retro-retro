import type { BoardElement } from '@retro/shared-types';

/** Boîte englobante approchée d'un élément, en coordonnées du board (tâche 0018). */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export function elementBox(el: BoardElement): Box {
  switch (el.type) {
    case 'SHAPE':
      if (el.shapeType === 'circle') {
        return { left: el.x - el.radiusX, top: el.y - el.radiusY, right: el.x + el.radiusX, bottom: el.y + el.radiusY };
      }
      if (el.shapeType === 'polygon' && el.points.length >= 2) {
        const xs = el.points.filter((_, i) => i % 2 === 0).map((v) => v + el.x);
        const ys = el.points.filter((_, i) => i % 2 === 1).map((v) => v + el.y);
        return { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
      }
      return { left: el.x, top: el.y, right: el.x + el.width, bottom: el.y + el.height };
    case 'POSTIT':
    case 'IMAGE':
      return { left: el.x, top: el.y, right: el.x + el.width, bottom: el.y + el.height };
    case 'TEXT':
      return { left: el.x, top: el.y, right: el.x + el.width, bottom: el.y + el.fontSize * 2 };
    case 'STAMP':
      return { left: el.x, top: el.y, right: el.x + el.size, bottom: el.y + el.size };
  }
}

/** Union des boîtes (au moins une zone de 1200 × 800 autour de l'origine pour un board vide). */
export function unionBox(boxes: Box[]): Box {
  if (boxes.length === 0) return { left: -600, top: -400, right: 600, bottom: 400 };
  return {
    left: Math.min(...boxes.map((b) => b.left)),
    top: Math.min(...boxes.map((b) => b.top)),
    right: Math.max(...boxes.map((b) => b.right)),
    bottom: Math.max(...boxes.map((b) => b.bottom)),
  };
}
