import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { createUser, findSquadById } from '../helpers/dbFixtures';
import { BASE_URL } from '../helpers/config';

/** Tâche 0009 : lien de partage (modale, copie dans le presse-papier, arrivée par lien). */

When(/^je clique sur le bouton Copier$/, async function (this: RetroWorld) {
  await this.page.getByTestId('share-copy').click();
});

Then(/^la modale de partage affiche une URL contenant l'identifiant du board$/, async function (this: RetroWorld) {
  const boardId = this.boards.get('Rétro Partage')!;
  await expect(this.page.getByTestId('share-url')).toHaveText(`${BASE_URL}/?boardId=${boardId}`);
});

Then(/^l'URL est copiée dans le presse-papier$/, async function (this: RetroWorld) {
  const boardId = this.boards.get('Rétro Partage')!;
  const clipboard = await this.page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toBe(`${BASE_URL}/?boardId=${boardId}`);
});

Then(/^le bouton affiche "([^"]+)"$/, async function (this: RetroWorld, label: string) {
  await expect(this.page.getByTestId('share-copy')).toHaveText(label);
});

Then(/^pour "([^"]+)", le menu burger propose "([^"]+)"$/, async function (this: RetroWorld, name: string, label: string) {
  const page = this.pages.get(name);
  if (!page) throw new Error(`${name} n'a pas ouvert le board`);
  await page.getByTestId('burger-button').click();
  await expect(page.getByRole('button', { name: label, exact: true })).toBeVisible();
});

Given(/^(?:que )?"([^"]+)" n'est pas membre de la squad$/, async function (this: RetroWorld, name: string) {
  this.users.set(name, await createUser({ firstName: name, lastName: 'Invité' }));
});

When(/^"([^"]+)" ouvre le lien de partage du board "([^"]+)"$/, async function (this: RetroWorld, name: string, title: string) {
  const boardId = this.boards.get(title);
  if (!boardId) throw new Error(`Board inconnu : ${title}`);
  const page = await this.openActor(name, this.actor(name));
  await page.goto(`/?boardId=${boardId}`);
  await expect(page).toHaveURL(new RegExp(`/board/${boardId}$`));
});

Then(/^"([^"]+)" rejoint automatiquement la squad du board$/, async function (this: RetroWorld, name: string) {
  const boardId = [...this.boards.values()].at(-1)!;
  const squadId = await this.page.request.get(`/api/boards/${boardId}`).then((r) => r.json()).then((b: { board: { squadId: string } }) => b.board.squadId);
  const squad = await findSquadById(squadId);
  expect(squad?.members.some((m: { userId: { toHexString(): string } }) => m.userId.toHexString() === this.actor(name).id)).toBe(true);
});

Then(/^"([^"]+)" voit le board "([^"]+)"$/, async function (this: RetroWorld, name: string, title: string) {
  const page = this.pages.get(name)!;
  await expect(page.getByTestId('board-title')).toHaveText(title);
});
