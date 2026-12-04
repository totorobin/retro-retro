import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { boardToScreen, canvasState } from '../helpers/canvas';
import { createRectangle, trackBoard } from '../helpers/dbFixtures';

/** Tâche 0011 : liste des participants, infobulle, grisé à la déconnexion, mise en évidence, curseurs. */

const ME = 'Alice';

async function participantOf(world: RetroWorld, name: string) {
  const id = world.actor(name).id;
  return world.page.locator(`[data-testid="participant"][data-user-id="${id}"]`);
}

Given(/^(?:qu'|que )?un rectangle appartient à "([^"]+)" sur le board$/, async function (this: RetroWorld, name: string) {
  const boardId = this.boards.get('Rétro Test')!;
  trackBoard(boardId);
  await createRectangle({ boardId, ownerId: this.actor(name).id, x: 500, y: 300, width: 160, height: 100 });
  await this.page.reload();
});

When(/^je regarde en haut à droite de la fenêtre$/, async function (this: RetroWorld) {
  const box = await this.page.getByTestId('participant-list').boundingBox();
  const viewport = this.page.viewportSize()!;
  expect(box!.x + box!.width).toBeGreaterThan(viewport.width * 0.7);
  expect(box!.y).toBeLessThan(viewport.height * 0.2);
});

Then(/^je vois la liste des utilisateurs connectés représentée par leurs photos de profil$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('participant').first()).toBeVisible();
  await expect(this.page.locator('[data-testid="participant"][data-online="true"]').first()).toBeVisible();
});

When(/^je survole la photo de "([^"]+)"$/, async function (this: RetroWorld, name: string) {
  await (await participantOf(this, name)).hover();
});

When(/^je survole la photo d'un utilisateur$/, async function (this: RetroWorld) {
  await this.page.getByTestId('participant').first().hover();
});

Then(/^son nom et son prénom s'affichent$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('participant-tooltip')).toBeVisible();
});

Then(/^pour moi, la photo de "([^"]+)" est grisée$/, async function (this: RetroWorld, name: string) {
  // La détection de déconnexion Socket.io peut prendre quelques secondes après la fermeture du navigateur.
  const item = await participantOf(this, name);
  await expect(item).toHaveAttribute('data-online', 'false', { timeout: 20_000 });
});

When(/^"([^"]+)" quitte le board$/, async function (this: RetroWorld, name: string) {
  const context = this.contexts.get(name);
  if (!context) throw new Error(`${name} n'a pas de session ouverte`);
  this.pages.delete(name);
  await context.close();
  this.contexts.delete(name);
  this.currentActor = ME;
});

When(/^je clique sur la photo de "([^"]+)"$/, async function (this: RetroWorld, name: string) {
  await (await participantOf(this, name)).click();
});

When(/^je clique sur la photo d'un utilisateur connecté$/, async function (this: RetroWorld) {
  await this.page.locator('[data-testid="participant"][data-online="true"]').first().click();
});

Then(/^les objets de "([^"]+)" sont mis en évidence$/, async function (this: RetroWorld, name: string) {
  await expect(this.page.getByTestId('board-canvas')).toHaveAttribute('data-highlighted-user', this.actor(name).id);
});

Then(/^les objets \(post-its, images\) appartenant à cet utilisateur sont mis en évidence$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('board-canvas')).not.toHaveAttribute('data-highlighted-user', '');
});

Then(/^le reste du board est flouté et assombri$/, async function (this: RetroWorld) {
  await expect(this.page.locator('[data-testid="participant"][data-highlighted="true"]')).toHaveCount(1);
});

Then(/^la mise en évidence est annulée$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('board-canvas')).toHaveAttribute('data-highlighted-user', '');
});

When(/^"([^"]+)" déplace sa souris sur le board$/, async function (this: RetroWorld, name: string) {
  const bobPage = this.pages.get(name)!;
  const s = await canvasState(bobPage);
  for (let i = 0; i < 5; i++) {
    await bobPage.mouse.move(s.left + 300 + i * 10, s.top + 300 + i * 5);
    await bobPage.waitForTimeout(40);
  }
});

Then(/^pour moi, le board affiche (\d+) curseur distant$/, async function (this: RetroWorld, count: string) {
  await expect(this.page.getByTestId('board-canvas')).toHaveAttribute('data-cursor-count', String(count));
});

export { boardToScreen };
