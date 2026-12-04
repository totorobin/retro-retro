import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { createBoard, findBoardById, trackBoard } from '../helpers/dbFixtures';
import { ensureAlice, ensureSquad } from './common.steps';

/** Tâche 0007 : modes Création / Présentation, switch propriétaire, barre d'outils, "Tout dévoiler". */

const MODE_VALUES: Record<string, string> = { Création: 'creation', Présentation: 'presentation' };

Given(/^(?:que )?j'accède à un board que j'ai créé$/, async function (this: RetroWorld) {
  await ensureAlice(this);
  const squadId = await ensureSquad(this, 'Squad Test', 'Alice');
  const boardId = await createBoard({ title: 'Rétro Test', squadId, ownerId: this.actor('Alice').id });
  trackBoard(boardId);
  this.boards.set('Rétro Test', boardId);
  await this.page.goto(`/board/${boardId}`);
  await expect(this.page.getByTestId('board-title')).toHaveText('Rétro Test');
});

When(/^(?:que )?je passe le board en mode "([^"]+)" via le switch en haut au centre$/, async function (this: RetroWorld, label: string) {
  const target = MODE_VALUES[label];
  const toggle = this.page.getByTestId('mode-switch');
  if ((await toggle.getAttribute('data-mode')) !== target) await toggle.click();
  await expect(toggle).toHaveAttribute('data-mode', target);
});

Then(/^le switch de mode est visible$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('mode-switch')).toBeVisible();
});

Then(/^pour "([^"]+)", le switch de mode n'est pas visible$/, async function (this: RetroWorld, name: string) {
  const page = this.pages.get(name);
  if (!page) throw new Error(`${name} n'a pas ouvert le board`);
  await expect(page.getByTestId('board-title')).toBeVisible();
  await expect(page.getByTestId('mode-switch')).toHaveCount(0);
});

Then(/^le mode du board est "([^"]+)"$/, async function (this: RetroWorld, label: string) {
  await expect(this.page.getByTestId('toolbar-left')).toHaveAttribute('data-mode', MODE_VALUES[label]);
});

Then(/^pour "([^"]+)", le mode du board est "([^"]+)"$/, async function (this: RetroWorld, name: string, label: string) {
  const page = this.pages.get(name);
  if (!page) throw new Error(`${name} n'a pas ouvert le board`);
  await expect(page.getByTestId('toolbar-left')).toHaveAttribute('data-mode', MODE_VALUES[label]);
});

Then(/^le mode "([^"]+)" est enregistré en base pour le board$/, async function (this: RetroWorld, mode: string) {
  const board = await findBoardById(this.boards.get('Rétro Test')!);
  expect(board?.mode).toBe(mode);
});

Then(/^la barre d'outils affiche les outils du mode Création$/, async function (this: RetroWorld) {
  const toolbar = this.page.getByTestId('toolbar-left');
  await expect(toolbar).toHaveAttribute('data-mode', 'creation');
  await expect(this.page.getByTestId('tool-rectangle')).toBeVisible();
  await expect(this.page.getByTestId('tool-postit')).toHaveCount(0);
});

Then(/^la barre d'outils affiche les outils du mode Présentation$/, async function (this: RetroWorld) {
  const toolbar = this.page.getByTestId('toolbar-left');
  await expect(toolbar).toHaveAttribute('data-mode', 'presentation');
  await expect(this.page.getByTestId('tool-postit')).toBeVisible();
  await expect(this.page.getByTestId('tool-laser')).toBeVisible();
  await expect(this.page.getByTestId('tool-rectangle')).toHaveCount(0);
});

Then(/^le bouton "Tout dévoiler" n'est pas visible$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('reveal-all-switch')).toHaveCount(0);
});

Then(/^le bouton "Tout dévoiler" est visible$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('reveal-all-switch')).toBeVisible();
});
