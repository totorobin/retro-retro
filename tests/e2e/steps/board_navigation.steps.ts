import { Given, Then, When } from '@cucumber/cucumber';
import { expect, type Locator, type Page } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { createBoard, trackBoard } from '../helpers/dbFixtures';
import { ensureAlice, ensureSquad } from './common.steps';

/** Tâches 0006 (entête, retour à l'accueil) et 0008 (zoom, pan, bornes du zoom). */

interface Viewport {
  scale: number;
  x: number;
  y: number;
}

async function readViewport(canvas: Locator): Promise<Viewport> {
  return {
    scale: Number(await canvas.getAttribute('data-scale')),
    x: Number(await canvas.getAttribute('data-x')),
    y: Number(await canvas.getAttribute('data-y')),
  };
}

async function canvasCenter(page: Page): Promise<{ x: number; y: number; box: { x: number; y: number } }> {
  const box = await page.getByTestId('board-canvas').boundingBox();
  if (!box) throw new Error('Canevas introuvable');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box };
}

Given(/^(?:que )?j'accède à un board existant "([^"]+)"$/, async function (this: RetroWorld, title: string) {
  await ensureAlice(this);
  const squadId = await ensureSquad(this, 'Squad Test', 'Alice');
  const boardId = await createBoard({ title, squadId, ownerId: this.actor('Alice').id });
  trackBoard(boardId);
  this.boards.set(title, boardId);
  await this.page.goto(`/board/${boardId}`);
  await expect(this.page.getByTestId('board-title')).toHaveText(title);
});

When(/^j'ouvre le menu burger en haut à gauche$/, async function (this: RetroWorld) {
  await this.page.getByTestId('burger-button').click();
  await expect(this.page.getByTestId('burger-menu')).toBeVisible();
});

Then(/^je suis redirigé vers la page d'accueil de la Squad$/, async function (this: RetroWorld) {
  await expect(this.page).toHaveURL(/\/squad\/[a-f0-9]{24}$/);
});

Then(/^le titre du board "([^"]+)" s'affiche en haut à gauche$/, async function (this: RetroWorld, title: string) {
  await expect(this.page.getByTestId('board-title')).toHaveText(title);
});

When(/^j'utilise la molette de la souris pour zoomer$/, async function (this: RetroWorld) {
  const canvas = this.page.getByTestId('board-canvas');
  this.viewportSnapshot = await readViewport(canvas);
  const center = await canvasCenter(this.page);
  await this.page.mouse.move(center.x, center.y);
  await this.page.mouse.wheel(0, -100);
});

Then(/^l'affichage de la zone centrale s'agrandit$/, async function (this: RetroWorld) {
  const before = this.viewportSnapshot!;
  await expect.poll(async () => (await readViewport(this.page.getByTestId('board-canvas'))).scale).toBeGreaterThan(before.scale);
});

When(/^je maintiens le clic droit et déplace la souris$/, async function (this: RetroWorld) {
  this.viewportSnapshot = await readViewport(this.page.getByTestId('board-canvas'));
  const center = await canvasCenter(this.page);
  await this.page.mouse.move(center.x, center.y);
  await this.page.mouse.down({ button: 'right' });
  await this.page.mouse.move(center.x + 120, center.y + 60, { steps: 10 });
  await this.page.mouse.up({ button: 'right' });
});

Then(/^la vue se déplace sur la surface infinie du board$/, async function (this: RetroWorld) {
  const before = this.viewportSnapshot!;
  await expect
    .poll(async () => {
      const now = await readViewport(this.page.getByTestId('board-canvas'));
      return Math.round(now.x - before.x) + ',' + Math.round(now.y - before.y);
    })
    .toBe('120,60');
});

When(/^je place le curseur au centre du board puis je zoome à la molette$/, async function (this: RetroWorld) {
  this.viewportSnapshot = await readViewport(this.page.getByTestId('board-canvas'));
  const center = await canvasCenter(this.page);
  await this.page.mouse.move(center.x, center.y);
  await this.page.mouse.wheel(0, -200);
  await expect.poll(async () => (await readViewport(this.page.getByTestId('board-canvas'))).scale).not.toBe(this.viewportSnapshot!.scale);
});

Then(/^le point du board sous le curseur reste à la même position$/, async function (this: RetroWorld) {
  const before = this.viewportSnapshot!;
  const after = await readViewport(this.page.getByTestId('board-canvas'));
  const center = await canvasCenter(this.page);
  const local = { x: center.x - center.box.x, y: center.y - center.box.y };
  const boardBefore = { x: (local.x - before.x) / before.scale, y: (local.y - before.y) / before.scale };
  const boardAfter = { x: (local.x - after.x) / after.scale, y: (local.y - after.y) / after.scale };
  expect(Math.abs(boardAfter.x - boardBefore.x)).toBeLessThan(0.5);
  expect(Math.abs(boardAfter.y - boardBefore.y)).toBeLessThan(0.5);
});

When(/^je zoome fortement à la molette$/, async function (this: RetroWorld) {
  const center = await canvasCenter(this.page);
  await this.page.mouse.move(center.x, center.y);
  for (let i = 0; i < 80; i++) await this.page.mouse.wheel(0, -100);
});

Then(/^le zoom est plafonné à 5x$/, async function (this: RetroWorld) {
  await expect.poll(async () => (await readViewport(this.page.getByTestId('board-canvas'))).scale).toBe(5);
});

When(/^je dézoome fortement à la molette$/, async function (this: RetroWorld) {
  const center = await canvasCenter(this.page);
  await this.page.mouse.move(center.x, center.y);
  for (let i = 0; i < 120; i++) await this.page.mouse.wheel(0, 100);
});

Then(/^le zoom est plancher à 0\.1x$/, async function (this: RetroWorld) {
  await expect.poll(async () => (await readViewport(this.page.getByTestId('board-canvas'))).scale).toBeCloseTo(0.1, 5);
});

/** Tâche 0018 : mini-map (clic = déplacement de la vue principale). */

When(/^je clique sur un point spécifique de la mini-map en bas à droite$/, async function (this: RetroWorld) {
  this.viewportSnapshot = await readViewport(this.page.getByTestId('board-canvas'));
  const box = await this.page.getByTestId('minimap').boundingBox();
  if (!box) throw new Error('Mini-map introuvable');
  await this.page.mouse.click(box.x + 40, box.y + 30);
});

Then(/^la vue principale se déplace immédiatement vers cette zone du board$/, async function (this: RetroWorld) {
  const before = this.viewportSnapshot!;
  await expect
    .poll(async () => {
      const now = await readViewport(this.page.getByTestId('board-canvas'));
      return Math.abs(now.x - before.x) + Math.abs(now.y - before.y);
    })
    .toBeGreaterThan(50);
});
