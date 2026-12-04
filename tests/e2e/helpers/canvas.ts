import type { Locator, Page } from '@playwright/test';

/**
 * Coordonnées du canevas Konva. Le conteneur `board-canvas` publie data-x, data-y, data-scale :
 * un point (cx, cy) du board est à l'écran en (rect.left + x + cx * scale, rect.top + y + cy * scale).
 */
export interface CanvasState {
  scale: number;
  x: number;
  y: number;
  left: number;
  top: number;
}

export async function canvasState(page: Page): Promise<CanvasState> {
  const canvas: Locator = page.getByTestId('board-canvas');
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Canevas introuvable');
  return {
    scale: Number(await canvas.getAttribute('data-scale')),
    x: Number(await canvas.getAttribute('data-x')),
    y: Number(await canvas.getAttribute('data-y')),
    left: box.x,
    top: box.y,
  };
}

/** Position écran d'un point du board. */
export async function boardToScreen(page: Page, boardX: number, boardY: number): Promise<{ x: number; y: number }> {
  const s = await canvasState(page);
  return { x: s.left + s.x + boardX * s.scale, y: s.top + s.y + boardY * s.scale };
}

/** Taille écran correspondant à une longueur du board. */
export async function boardLengthToScreen(page: Page, length: number): Promise<number> {
  return length * (await canvasState(page)).scale;
}
