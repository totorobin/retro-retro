import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { boardToScreen, canvasState } from '../helpers/canvas';
import { createText, findBoardElements, findElementById, trackBoard } from '../helpers/dbFixtures';

/** Tâches 0010 (zone), 0016 (post-it dans une zone) et 0017 (image). Le texte (0019) est ajouté plus tard. */

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);
const COLORS: Record<string, string> = { Bleu: '#90caf9' };

function boardId(world: RetroWorld): string {
  return world.boards.get('Rétro Test')!;
}

async function rectangles(world: RetroWorld) {
  return (await findBoardElements(boardId(world))).filter((el) => el.shapeType === 'rectangle');
}

When(/^(?:que )?je dessine un rectangle sur le board$/, async function (this: RetroWorld) {
  const s = await canvasState(this.page);
  const center = { x: s.left + 400, y: s.top + 300 };
  await this.page.mouse.move(center.x - 100, center.y - 100);
  await this.page.mouse.down();
  await this.page.mouse.move(center.x + 100, center.y + 100, { steps: 8 });
  await this.page.mouse.up();
});

Then(/^un nouveau rectangle est créé$/, async function (this: RetroWorld) {
  await expect.poll(async () => (await rectangles(this)).length).toBe(1);
});

When(/^(?:que )?je modifie la couleur de fond et la transparence du rectangle$/, async function (this: RetroWorld) {
  await this.page.getByTestId('prop-fill-color').fill('#ff0000');
  await this.page.getByTestId('prop-fill-opacity').evaluate((el) => {
    const input = el as HTMLInputElement;
    input.value = '40';
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
});

When(/^(?:que )?je définis la couleur des post-its par défaut sur "([^"]+)" pour cette zone$/, async function (this: RetroWorld, name: string) {
  await this.page.getByTestId('prop-postit-default-color').fill(COLORS[name]);
});

Then(/^les propriétés du rectangle sont immédiatement mises à jour \(LWW\)$/, async function (this: RetroWorld) {
  await expect
    .poll(async () => {
      const [rect] = await rectangles(this);
      return { fill: rect?.fillColor, opacity: rect?.fillOpacity, zone: rect?.postitDefaultColor };
    })
    .toEqual({ fill: '#ff0000', opacity: 0.4, zone: COLORS.Bleu });
});

When(/^(?:que )?je place un post-it dans cette zone$/, async function (this: RetroWorld) {
  const [rect] = await rectangles(this);
  const center = await boardToScreen(this.page, rect.x + rect.width / 2, rect.y + rect.height / 2);
  await this.page.getByTestId('tool-postit').click();
  await this.page.mouse.click(center.x, center.y);
  await expect
    .poll(async () => (await findBoardElements(boardId(this))).some((el) => el.type === 'POSTIT'))
    .toBe(true);
});

Then(/^les post-its créés dans cette zone prendront la couleur "([^"]+)"$/, async function (this: RetroWorld, name: string) {
  const postit = (await findBoardElements(boardId(this))).find((el) => el.type === 'POSTIT');
  expect(postit?.color).toBe(COLORS[name]);
});

When(/^(?:que )?j'importe une image sur le board$/, async function (this: RetroWorld) {
  await this.page.getByTestId('image-input').setInputFiles({ name: 'pixel.png', mimeType: 'image/png', buffer: PNG_1X1 });
  await expect
    .poll(async () => (await findBoardElements(boardId(this))).some((el) => el.type === 'IMAGE'))
    .toBe(true);
});

When(/^(?:que )?je la redimensionne$/, async function (this: RetroWorld) {
  const [image] = (await findBoardElements(boardId(this))).filter((el) => el.type === 'IMAGE');
  const corner = await boardToScreen(this.page, image.x + image.width, image.y + image.height);
  await this.page.mouse.move(corner.x, corner.y);
  await this.page.mouse.down();
  await this.page.mouse.move(corner.x + 80, corner.y + 40, { steps: 8 });
  await this.page.mouse.up();
});

let imageXBeforeMove = 0;
When(/^(?:que )?je la déplace$/, async function (this: RetroWorld) {
  const [image] = (await findBoardElements(boardId(this))).filter((el) => el.type === 'IMAGE');
  imageXBeforeMove = image.x;
  const center = await boardToScreen(this.page, image.x + image.width / 2, image.y + image.height / 2);
  await this.page.mouse.move(center.x, center.y);
  await this.page.mouse.down();
  await this.page.mouse.move(center.x + 100, center.y + 50, { steps: 8 });
  await this.page.mouse.up();
});

Then(/^l'image est affichée avec les dimensions et la position souhaitées pour tous les participants$/, async function (this: RetroWorld) {
  await expect
    .poll(async () => {
      const [image] = (await findBoardElements(boardId(this))).filter((el) => el.type === 'IMAGE');
      return image ? { moved: image.x - imageXBeforeMove > 50, resized: image.width > 300 } : null;
    })
    .toEqual({ moved: true, resized: true });
  await expect(this.page.getByTestId('board-canvas')).toHaveAttribute('data-element-count', '1');
});

export { findElementById };

/** Tâche 0019 : bloc de texte (création, édition inline, déplacement, taille). */

async function textBlocks(world: RetroWorld) {
  return (await findBoardElements(boardId(world))).filter((el) => el.type === 'TEXT');
}

const TEXT_POSITION = { x: 100, y: 100 };

When(/^(?:que )?j'ajoute un bloc de texte avec le contenu "([^"]+)"$/, async function (this: RetroWorld, content: string) {
  await this.page.getByTestId('tool-text').click();
  const point = await boardToScreen(this.page, TEXT_POSITION.x, TEXT_POSITION.y);
  await this.page.mouse.click(point.x, point.y);
  const editor = this.page.getByTestId('text-editor');
  await expect(editor).toBeVisible();
  await editor.fill(content);
  await this.page.keyboard.press('Escape');
  await expect(this.page.getByTestId('text-editor')).toHaveCount(0);
});

When(/^(?:que )?je le place en haut d'une zone$/, async function (this: RetroWorld) {
  const point = await boardToScreen(this.page, TEXT_POSITION.x + 20, TEXT_POSITION.y + 10);
  await this.page.mouse.move(point.x, point.y);
  await this.page.mouse.down();
  await this.page.mouse.move(point.x + 60, point.y + 40, { steps: 8 });
  await this.page.mouse.up();
});

Then(/^le texte est visible par tous les participants connectés$/, async function (this: RetroWorld) {
  await expect.poll(async () => (await textBlocks(this)).map((t) => t.content)).toEqual(['Points Positifs']);
  await expect(this.pages.get('Bob')!.getByTestId('board-canvas')).toHaveAttribute('data-element-count', '1');
});

Given(/^(?:qu'|que )?un bloc de texte "([^"]+)" existe sur le board$/, async function (this: RetroWorld, content: string) {
  trackBoard(boardId(this));
  await createText({ boardId: boardId(this), ownerId: this.actor('Alice').id, x: TEXT_POSITION.x, y: TEXT_POSITION.y, content });
  await this.page.reload();
  await expect(this.page.getByTestId('board-canvas')).toHaveAttribute('data-element-count', '1');
});

When(/^(?:que )?je double-clique sur le bloc de texte$/, async function (this: RetroWorld) {
  const point = await boardToScreen(this.page, TEXT_POSITION.x + 20, TEXT_POSITION.y + 10);
  await this.page.mouse.dblclick(point.x, point.y);
  await expect(this.page.getByTestId('text-editor')).toBeVisible();
});

When(/^(?:que )?je remplace le contenu par "([^"]+)" puis j'appuie sur la touche Échap$/, async function (this: RetroWorld, content: string) {
  const editor = this.page.getByTestId('text-editor');
  await editor.fill(content);
  await this.page.keyboard.press('Escape');
});

Then(/^le contenu du bloc de texte est "([^"]+)"$/, async function (this: RetroWorld, content: string) {
  await expect.poll(async () => (await textBlocks(this)).map((t) => t.content)).toEqual([content]);
});

When(/^(?:que )?je sélectionne le bloc de texte$/, async function (this: RetroWorld) {
  const point = await boardToScreen(this.page, TEXT_POSITION.x + 20, TEXT_POSITION.y + 10);
  await this.page.mouse.click(point.x, point.y);
});

When(/^(?:que )?je modifie la taille du texte à (\d+)$/, async function (this: RetroWorld, size: number) {
  await this.page.getByTestId('prop-font-size').evaluate((el, value) => {
    const input = el as HTMLInputElement;
    input.value = String(value);
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, size);
  (this as RetroWorld & { fontSize?: number }).fontSize = Number(size);
});

Then(/^la taille du texte est enregistrée en base de données$/, async function (this: RetroWorld) {
  const expected = (this as RetroWorld & { fontSize?: number }).fontSize;
  await expect.poll(async () => (await textBlocks(this))[0]?.fontSize).toBe(expected);
});
