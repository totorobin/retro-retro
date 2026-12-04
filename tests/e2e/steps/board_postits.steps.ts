import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { boardToScreen, canvasState } from '../helpers/canvas';
import { createPostit, findBoardElements, findElementById, trackBoard } from '../helpers/dbFixtures';

/** Tâche 0016 : post-its (création, texte privé, dévoilement, verrou, réactions, suppression). */

const EMOJI_BY_NAME: Record<string, string> = { 'Pouce levé': '👍' };
// Post-it placé près de l'origine (visible à l'ouverture : le canevas est centré sur (0, 0)).
const POSTIT_CENTER = { x: 100, y: 100 };
const postitIds = new Map<string, string>();

/**
 * Les fixtures écrivent directement en base (sans diffusion) : toutes les pages ouvertes sont rechargées,
 * puis on attend que chaque participant ait rejoint la salle Socket.io (son avatar est en ligne).
 */
async function reloadAll(world: RetroWorld): Promise<void> {
  for (const [name, page] of world.pages) {
    await page.reload();
    const user = world.users.get(name);
    if (user) {
      await expect(
        page.locator(`[data-testid="participant"][data-user-id="${user.id}"][data-online="true"]`),
      ).toBeVisible();
    }
  }
}

function boardId(world: RetroWorld): string {
  return world.boards.get('Rétro Test')!;
}

async function postitsOf(world: RetroWorld, ownerName: string) {
  const owner = world.actor(ownerName).id;
  return (await findBoardElements(boardId(world))).filter(
    (el) => el.type === 'POSTIT' && el.ownerId.toHexString() === owner,
  );
}

async function dragPostit(page: RetroWorld['page'], from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 10 });
}

Given(/^(?:que )?j'ai créé plusieurs post-its privés$/, async function (this: RetroWorld) {
  trackBoard(boardId(this));
  await createPostit({ boardId: boardId(this), ownerId: this.actor('Alice').id, x: 100, y: 100, text: 'Privé 1' });
  await createPostit({ boardId: boardId(this), ownerId: this.actor('Alice').id, x: 400, y: 100, text: 'Privé 2' });
  await reloadAll(this);
});

Given(/^(?:qu'|que )?un post-it de "([^"]+)" existe sur le board$/, async function (this: RetroWorld, name: string) {
  trackBoard(boardId(this));
  const id = await createPostit({ boardId: boardId(this), ownerId: this.actor(name).id, x: 0, y: 0, text: `Idée de ${name}` });
  postitIds.set(name, id);
  await reloadAll(this);
  await expect(this.page.getByTestId('board-canvas')).toHaveAttribute('data-element-count', '1');
});

When(/^(?:que )?je sélectionne l'outil post-it$/, async function (this: RetroWorld) {
  await this.page.getByTestId('tool-postit').click();
});

When(/^(?:que )?je saisis le texte "([^"]+)"$/, async function (this: RetroWorld, text: string) {
  const point = await boardToScreen(this.page, 100, 100);
  await this.page.mouse.click(point.x, point.y);
  const editor = this.page.getByTestId('postit-editor');
  await expect(editor).toBeVisible();
  await editor.fill(text);
  await editor.blur();
});

Then(/^le post-it est créé sur le board$/, async function (this: RetroWorld) {
  await expect.poll(async () => (await postitsOf(this, 'Alice')).length).toBeGreaterThan(0);
});

Then(/^le texte n'est lisible que par moi \(son créateur\) par défaut$/, async function (this: RetroWorld) {
  const [postit] = await postitsOf(this, 'Alice');
  expect(postit.isTextVisible).toBe(false);
  await expect(this.page.getByTestId('board-canvas')).toHaveAttribute('data-hidden-text-count', '0');
});

Then(/^pour "([^"]+)", le texte du post-it est masqué$/, async function (this: RetroWorld, name: string) {
  await expect(this.pages.get(name)!.getByTestId('board-canvas')).toHaveAttribute('data-hidden-text-count', '1');
});

When(/^(?:que )?j'actionne le switch "Tout dévoiler" en bas au centre$/, async function (this: RetroWorld) {
  await this.page.getByTestId('reveal-all-switch').click();
});

Then(/^l'ensemble de mes post-its deviennent lisibles pour tous les participants$/, async function (this: RetroWorld) {
  await expect.poll(async () => (await postitsOf(this, 'Alice')).every((p) => p.isTextVisible)).toBe(true);
  await expect(this.pages.get('Bob')!.getByTestId('board-canvas')).toHaveAttribute('data-hidden-text-count', '0');
});

When(/^(?:que )?je commence à déplacer le post-it$/, async function (this: RetroWorld) {
  const point = await boardToScreen(this.page, POSTIT_CENTER.x, POSTIT_CENTER.y);
  await dragPostit(this.page, point, { x: point.x + 40, y: point.y + 20 });
});

Then(/^j'en prends le contrôle exclusif \(verrouillage temporaire\)$/, async function (this: RetroWorld) {
  const id = postitIds.get('Bob')!;
  await expect.poll(async () => (await findElementById(id))?.lockedBy?.toHexString()).toBe(this.actor('Alice').id);
});

Then(/^l'élément est visuellement marqué comme verrouillé pour "([^"]+)"$/, async function (this: RetroWorld, name: string) {
  await expect(this.pages.get(name)!.getByTestId('board-canvas')).toHaveAttribute('data-locked-count', '1');
});

When(/^"([^"]+)" ne peut pas modifier ce post-it pendant que je le déplace$/, async function (this: RetroWorld, name: string) {
  const id = postitIds.get('Bob')!;
  const before = (await findElementById(id))!.x;
  const point = await boardToScreen(this.pages.get(name)!, POSTIT_CENTER.x, POSTIT_CENTER.y);
  await dragPostit(this.pages.get(name)!, point, { x: point.x + 120, y: point.y });
  await this.pages.get(name)!.mouse.up();
  expect((await findElementById(id))!.x).toBe(before);
});

When(/^(?:que )?je relâche le post-it$/, async function (this: RetroWorld) {
  await this.page.mouse.up();
});

Then(/^le verrou du post-it est libéré$/, async function (this: RetroWorld) {
  const id = postitIds.get('Bob')!;
  await expect.poll(async () => (await findElementById(id))?.lockedBy).toBeNull();
});

When(/^(?:que )?je sélectionne le post-it de "([^"]+)"$/, async function (this: RetroWorld, name: string) {
  expect(postitIds.has(name)).toBe(true);
  const point = await boardToScreen(this.page, POSTIT_CENTER.x, POSTIT_CENTER.y);
  await this.page.mouse.click(point.x, point.y);
});

When(/^(?:que )?j'ajoute un smiley "([^"]+)" sous ce post-it$/, async function (this: RetroWorld, name: string) {
  await this.page.locator(`[data-testid="reaction-option"][data-emoji="${EMOJI_BY_NAME[name]}"]`).click();
});

When(/^"([^"]+)" ajoute également un smiley "([^"]+)" sur ce même post-it$/, async function (this: RetroWorld, who: string, name: string) {
  const page = this.pages.get(who)!;
  const point = await boardToScreen(page, POSTIT_CENTER.x, POSTIT_CENTER.y);
  await page.mouse.click(point.x, point.y);
  await page.locator(`[data-testid="reaction-option"][data-emoji="${EMOJI_BY_NAME[name]}"]`).click();
});

Then(/^le smiley "([^"]+)" est affiché sous le post-it$/, async function (this: RetroWorld, name: string) {
  const id = postitIds.get('Bob')!;
  await expect.poll(async () => (await findElementById(id))?.reactions?.some((r: { emoji: string }) => r.emoji === EMOJI_BY_NAME[name])).toBe(true);
});

Then(/^un compteur d'incrément "(\d+)" s'affiche à côté du smiley$/, async function (this: RetroWorld, count: string) {
  const id = postitIds.get('Bob')!;
  await expect
    .poll(async () => (await findElementById(id))?.reactions?.find((r: { emoji: string }) => r.emoji === '👍')?.userIds?.length)
    .toBe(Number(count));
});

export { canvasState };
