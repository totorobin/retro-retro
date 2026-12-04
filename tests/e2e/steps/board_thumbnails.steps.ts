import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { findBoardById, createRectangle } from '../helpers/dbFixtures';

/** Tâche 0020 : miniatures (capture à la sortie et après 10 s d'inactivité, affichage sur l'accueil). */

const thumbnailUrls = new Map<string, string | null>();

async function thumbnailOf(world: RetroWorld, title: string): Promise<string | null> {
  const board = await findBoardById(world.boards.get(title)!);
  return (board?.thumbnailUrl as string | null) ?? null;
}

When(/^je quitte le board via le menu burger$/, async function (this: RetroWorld) {
  await this.page.getByTestId('burger-button').click();
  await this.page.getByTestId('menu-leave-board').click();
  await expect(this.page).toHaveURL(/\/squad\//);
});

Then(/^la miniature du board "([^"]+)" est enregistrée$/, async function (this: RetroWorld, title: string) {
  await expect.poll(() => thumbnailOf(this, title), { timeout: 15_000 }).not.toBeNull();
  thumbnailUrls.set(title, await thumbnailOf(this, title));
});

Then(/^la miniature du board "([^"]+)" est mise à jour$/, async function (this: RetroWorld, title: string) {
  const previous = thumbnailUrls.get(title);
  await expect.poll(() => thumbnailOf(this, title), { timeout: 15_000 }).not.toBe(previous);
});

Then(/^sur la page d'accueil, le board "([^"]+)" affiche sa miniature$/, async function (this: RetroWorld, title: string) {
  await this.page.goto(`/squad/${this.squads.get('Squad Test')}`);
  const card = this.page.locator(`[data-testid="board-card"][data-board-id="${this.boards.get(title)}"]`);
  await expect(card.getByTestId('board-thumbnail')).toBeVisible();
});

Then(/^le board "([^"]+)" affiche un emplacement par défaut$/, async function (this: RetroWorld, title: string) {
  const card = this.page.locator(`[data-testid="board-card"][data-board-id="${this.boards.get(title)}"]`);
  await expect(card.getByTestId('board-thumbnail-placeholder')).toBeVisible();
});

export { createRectangle };

/** Second tracé décalé : évite de démarrer sur la forme déjà sélectionnée (poignées du transformer). */
When(/^(?:que )?je dessine un rectangle à côté sur le board de (\d+) pixels de côté$/, async function (this: RetroWorld, size: number) {
  const { canvasState } = await import('../helpers/canvas');
  const s = await canvasState(this.page);
  const start = { x: s.left + 800, y: s.top + 150 };
  const half = Number(size) / 2;
  await this.page.mouse.move(start.x - half, start.y - half);
  await this.page.mouse.down();
  await this.page.mouse.move(start.x + half, start.y + half, { steps: 8 });
  await this.page.mouse.up();
});
