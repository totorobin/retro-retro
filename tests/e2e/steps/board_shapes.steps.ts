import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { boardLengthToScreen, boardToScreen, canvasState } from '../helpers/canvas';
import { createRectangle, findBoardElements, findElementById, trackBoard } from '../helpers/dbFixtures';

/** Tâche 0010 : rectangle (dessin, propriétés, déplacement, synchronisation, persistance). */

const RECT = { x: 100, y: 100, width: 200, height: 120 };
let lastRectangleId: string | null = null;

async function boardId(world: RetroWorld): Promise<string> {
  const id = world.boards.get('Rétro Test');
  if (!id) throw new Error('Board de test absent');
  return id;
}

async function countRectangles(world: RetroWorld): Promise<number> {
  return (await findBoardElements(await boardId(world))).filter((el) => el.shapeType === 'rectangle').length;
}

/** Trace un glisser-déposer en écran, du point de départ à l'arrivée. */
async function dragScreen(world: RetroWorld, from: { x: number; y: number }, to: { x: number; y: number }) {
  const page = world.page;
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
}

Given(/^(?:qu'|que )?un rectangle existe sur le board$/, async function (this: RetroWorld) {
  const id = await boardId(this);
  trackBoard(id);
  lastRectangleId = await createRectangle({ boardId: id, ownerId: this.actor('Alice').id, ...RECT });
  await this.page.reload();
  await expect(this.page.getByTestId('board-canvas')).toHaveAttribute('data-element-count', '1');
});

When(/^j'utilise l'outil de création de rectangle$/, async function (this: RetroWorld) {
  await this.page.getByTestId('tool-rectangle').click();
  await expect(this.page.getByTestId('tool-rectangle')).toHaveAttribute('aria-pressed', 'true');
});

When(/^(?:que )?je dessine un rectangle sur le board de (\d+) pixels de côté$/, async function (this: RetroWorld, size: string) {
  const s = await canvasState(this.page);
  const center = { x: s.left + 400, y: s.top + 300 };
  const half = Number(size) / 2;
  await dragScreen(this, { x: center.x - half, y: center.y - half }, { x: center.x + half, y: center.y + half });
});

When(/^(?:que )?je dessine un rectangle de (\d+) pixels de côté$/, async function (this: RetroWorld, size: string) {
  const s = await canvasState(this.page);
  const start = { x: s.left + 300, y: s.top + 300 };
  await dragScreen(this, start, { x: start.x + Number(size), y: start.y + Number(size) });
});

Then(/^un rectangle est créé sur le board$/, async function (this: RetroWorld) {
  await expect.poll(() => countRectangles(this)).toBe(1);
});

Then(/^le rectangle est enregistré en base de données$/, async function (this: RetroWorld) {
  const [rect] = (await findBoardElements(await boardId(this))).filter((el) => el.shapeType === 'rectangle');
  expect(rect).toMatchObject({ type: 'SHAPE', shapeType: 'rectangle' });
  expect(Math.round(rect.width)).toBeGreaterThanOrEqual(190);
});

Then(/^aucun rectangle n'est créé sur le board$/, async function (this: RetroWorld) {
  await this.page.waitForTimeout(500);
  expect(await countRectangles(this)).toBe(0);
});

When(/^je sélectionne le rectangle$/, async function (this: RetroWorld) {
  const center = await boardToScreen(this.page, RECT.x + RECT.width / 2, RECT.y + RECT.height / 2);
  await this.page.mouse.click(center.x, center.y);
  await expect(this.page.getByTestId('board-canvas')).toHaveAttribute('data-selected-id', lastRectangleId!);
});

When(/^(?:que )?je modifie la couleur de fond en "([^"]+)" et l'opacité à (\d+)$/, async function (this: RetroWorld, color: string, opacity: string) {
  await this.page.getByTestId('prop-fill-color').fill(color);
  await this.page.getByTestId('prop-fill-opacity').evaluate((el, value) => {
    const input = el as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, opacity);
  (this as RetroWorld & { expectedFill?: string; expectedOpacity?: number }).expectedFill = color;
  (this as RetroWorld & { expectedFill?: string; expectedOpacity?: number }).expectedOpacity = Number(opacity) / 100;
});

Then(/^les propriétés du rectangle sont enregistrées en base de données$/, async function (this: RetroWorld) {
  const expected = this as RetroWorld & { expectedFill?: string; expectedOpacity?: number };
  await expect
    .poll(async () => {
      const el = await findElementById(lastRectangleId!);
      return { fill: el?.fillColor, opacity: el?.fillOpacity };
    })
    .toEqual({ fill: expected.expectedFill, opacity: expected.expectedOpacity });
});

When(/^(?:que )?je déplace le rectangle de (\d+) pixels vers la droite$/, async function (this: RetroWorld, distance: string) {
  const center = await boardToScreen(this.page, RECT.x + RECT.width / 2, RECT.y + RECT.height / 2);
  await dragScreen(this, center, { x: center.x + Number(distance), y: center.y });
});

When(/^je tente de déplacer le rectangle$/, async function (this: RetroWorld) {
  const center = await boardToScreen(this.page, RECT.x + RECT.width / 2, RECT.y + RECT.height / 2);
  await dragScreen(this, center, { x: center.x + 100, y: center.y });
  await this.page.waitForTimeout(500);
});

When(/^(?:que )?je redimensionne le rectangle de (\d+) pixels par son coin bas-droit$/, async function (this: RetroWorld, distance: string) {
  const corner = await boardToScreen(this.page, RECT.x + RECT.width, RECT.y + RECT.height);
  await dragScreen(this, corner, { x: corner.x + Number(distance), y: corner.y + Number(distance) });
});

Then(/^la taille du rectangle est enregistrée en base de données$/, async function (this: RetroWorld) {
  await expect.poll(async () => (await findElementById(lastRectangleId!))?.width).toBeGreaterThan(RECT.width + 25);
});

Then(/^la position du rectangle est enregistrée en base de données$/, async function (this: RetroWorld) {
  await expect.poll(async () => (await findElementById(lastRectangleId!))?.x).toBeGreaterThan(RECT.x + 50);
});

Then(/^la position du rectangle en base de données est inchangée$/, async function (this: RetroWorld) {
  expect((await findElementById(lastRectangleId!))?.x).toBe(RECT.x);
});

Then(/^le board compte (\d+) élément$/, async function (this: RetroWorld, count: string) {
  await expect(this.page.getByTestId('board-canvas')).toHaveAttribute('data-element-count', String(count));
});

Then(/^pour "([^"]+)", le board compte (\d+) élément$/, async function (this: RetroWorld, name: string, count: string) {
  await expect(this.pages.get(name)!.getByTestId('board-canvas')).toHaveAttribute('data-element-count', String(count));
});

export { boardLengthToScreen };

/** Tâche 0014 : cercle / ovale (dessin, touche Maj, persistance). */

When(/^j'utilise l'outil de création de cercle$/, async function (this: RetroWorld) {
  await this.page.getByTestId('tool-circle').click();
  await expect(this.page.getByTestId('tool-circle')).toHaveAttribute('aria-pressed', 'true');
});

When(/^(?:que )?je dessine un cercle ovale sur le board$/, async function (this: RetroWorld) {
  const s = await canvasState(this.page);
  const center = { x: s.left + 400, y: s.top + 300 };
  await dragScreen(this, { x: center.x - 100, y: center.y - 60 }, { x: center.x + 100, y: center.y + 60 });
});

When(/^(?:que )?je dessine un cercle ovale en maintenant la touche Maj$/, async function (this: RetroWorld) {
  const s = await canvasState(this.page);
  const center = { x: s.left + 400, y: s.top + 300 };
  await this.page.keyboard.down('Shift');
  await dragScreen(this, { x: center.x - 100, y: center.y - 50 }, { x: center.x + 100, y: center.y + 50 });
  await this.page.keyboard.up('Shift');
});

async function circles(world: RetroWorld) {
  return (await findBoardElements(await boardId(world))).filter((el) => el.shapeType === 'circle');
}

Then(/^un cercle est créé sur le board$/, async function (this: RetroWorld) {
  await expect.poll(async () => (await circles(this)).length).toBe(1);
});

Then(/^le cercle est enregistré en base de données$/, async function (this: RetroWorld) {
  const [circle] = await circles(this);
  expect(circle).toMatchObject({ type: 'SHAPE', shapeType: 'circle' });
  expect(circle.radiusX).not.toBe(circle.radiusY);
});

Then(/^le cercle enregistré a le même rayon horizontal et vertical$/, async function (this: RetroWorld) {
  await expect.poll(async () => (await circles(this)).length).toBe(1);
  const [circle] = await circles(this);
  expect(Math.round(circle.radiusX)).toBe(Math.round(circle.radiusY));
});

/** Tâche 0015 : polygone irrégulier (sommets, double-clic, premier sommet, Échap). */

const POLYGON_POINTS = [
  { x: 300, y: 200 },
  { x: 500, y: 180 },
  { x: 540, y: 340 },
  { x: 320, y: 360 },
];

When(/^j'utilise l'outil de création de polygone$/, async function (this: RetroWorld) {
  await this.page.getByTestId('tool-polygon').click();
  await expect(this.page.getByTestId('tool-polygon')).toHaveAttribute('aria-pressed', 'true');
});

When(/^(?:que )?je clique sur (\d+) sommets du board$/, async function (this: RetroWorld, count: number) {
  const s = await canvasState(this.page);
  for (const point of POLYGON_POINTS.slice(0, Number(count))) {
    await this.page.mouse.click(s.left + point.x, s.top + point.y);
  }
});

When(/^(?:que )?je double-clique sur le dernier sommet$/, async function (this: RetroWorld) {
  const s = await canvasState(this.page);
  const last = POLYGON_POINTS[POLYGON_POINTS.length - 1];
  await this.page.mouse.dblclick(s.left + last.x, s.top + last.y);
});

When(/^(?:que )?je clique sur le premier sommet$/, async function (this: RetroWorld) {
  const s = await canvasState(this.page);
  await this.page.mouse.click(s.left + POLYGON_POINTS[0].x, s.top + POLYGON_POINTS[0].y);
});

When(/^(?:que )?j'appuie sur la touche Échap$/, async function (this: RetroWorld) {
  await this.page.keyboard.press('Escape');
});

async function polygons(world: RetroWorld) {
  return (await findBoardElements(await boardId(world))).filter((el) => el.shapeType === 'polygon');
}

Then(/^un polygone à (\d+) sommets est créé sur le board$/, async function (this: RetroWorld, count: number) {
  await expect.poll(async () => (await polygons(this)).length).toBe(1);
  const [polygon] = await polygons(this);
  expect(polygon.points.length / 2).toBe(Number(count));
});

Then(/^le polygone est enregistré en base de données$/, async function (this: RetroWorld) {
  const [polygon] = await polygons(this);
  expect(polygon).toMatchObject({ type: 'SHAPE', shapeType: 'polygon' });
});

Then(/^aucun polygone n'est créé sur le board$/, async function (this: RetroWorld) {
  await this.page.waitForTimeout(500);
  expect((await polygons(this)).length).toBe(0);
});
