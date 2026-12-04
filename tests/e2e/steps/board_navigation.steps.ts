import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { createBoard, trackBoard } from '../helpers/dbFixtures';
import { ensureAlice, ensureSquad } from './common.steps';

/** Tâche 0006 : ouverture d'un board, entête et retour à l'accueil via le menu burger. */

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
