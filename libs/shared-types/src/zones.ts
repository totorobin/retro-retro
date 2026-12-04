import type { BoardElement, ShapeElement } from './models';

/**
 * Trouve la couleur par défaut des post-its de la zone (forme) qui contient le point (x, y).
 * Les formes sont approchées par leur boîte englobante ; la dernière forme posée (z-index le plus haut) gagne.
 */
export function findZoneColorAt(elements: BoardElement[], x: number, y: number): string | null {
  const zones = elements.filter(
    (el): el is ShapeElement => el.type === 'SHAPE' && el.postitDefaultColor !== '',
  );
  for (let i = zones.length - 1; i >= 0; i--) {
    const zone = zones[i];
    const bounds = shapeBounds(zone);
    if (x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom) {
      return zone.postitDefaultColor;
    }
  }
  return null;
}

function shapeBounds(shape: ShapeElement) {
  if (shape.shapeType === 'polygon' && shape.points.length >= 2) {
    const xs = shape.points.filter((_, i) => i % 2 === 0).map((v) => v + shape.x);
    const ys = shape.points.filter((_, i) => i % 2 === 1).map((v) => v + shape.y);
    return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
  }
  if (shape.shapeType === 'circle') {
    return {
      left: shape.x - shape.radiusX,
      right: shape.x + shape.radiusX,
      top: shape.y - shape.radiusY,
      bottom: shape.y + shape.radiusY,
    };
  }
  return { left: shape.x, right: shape.x + shape.width, top: shape.y, bottom: shape.y + shape.height };
}
