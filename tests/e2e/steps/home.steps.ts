import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { addMemberToSquad, createBoard, createUser, findBoardByTitle, trackBoard } from '../helpers/dbFixtures';
import { ensureAlice } from './common.steps';

/** Tâche 0004 : page d'accueil de la squad (membres, boards, présence, création de board). */

const SQUAD = 'Squad Test';

function squadId(world: RetroWorld): string {
  const id = world.squads.get(SQUAD);
  if (!id) throw new Error('Squad de test absente : ouvrez la page d\'accueil d\'abord');
  return id;
}

async function ensureBob(world: RetroWorld): Promise<void> {
  if (!world.users.has('Bob')) world.users.set('Bob', await createUser({ firstName: 'Bob', lastName: 'Durand' }));
}

async function addBoard(world: RetroWorld, title: string, ownerName = 'Alice'): Promise<string> {
  const id = await createBoard({ title, squadId: squadId(world), ownerId: world.actor(ownerName).id });
  trackBoard(id);
  world.boards.set(title, id);
  return id;
}

Given(/^(?:que )?la squad contient le board "([^"]+)" créé avant le board "([^"]+)"$/, async function (this: RetroWorld, first: string, second: string) {
  await ensureAlice(this);
  await addBoard(this, first);
  await new Promise((resolve) => setTimeout(resolve, 10));
  await addBoard(this, second);
  if (this.pages.has('Alice')) await this.page.reload();
});

Given(/^(?:que )?la squad contient le board "([^"]+)"$/, async function (this: RetroWorld, title: string) {
  await ensureAlice(this);
  await addBoard(this, title);
});

Given(/^(?:que )?"([^"]+)" est membre de la squad et connecté$/, async function (this: RetroWorld, name: string) {
  await ensureAlice(this);
  await ensureBob(this);
  await addMemberToSquad(squadId(this), this.actor(name).id);
  const bobPage = await this.openActor(name, this.actor(name));
  await bobPage.goto(`/squad/${squadId(this)}`);
  this.currentActor = 'Alice';
  await this.page.reload();
});

Given(/^(?:que )?"([^"]+)" est membre de la squad et ouvre le board "([^"]+)"$/, async function (this: RetroWorld, name: string, title: string) {
  await ensureAlice(this);
  await ensureBob(this);
  await addMemberToSquad(squadId(this), this.actor(name).id);
  const bobPage = await this.openActor(name, this.actor(name));
  await bobPage.goto(`/board/${this.boards.get(title)}`);
  await expect(bobPage.getByTestId('board-title')).toHaveText(title);
  this.currentActor = 'Alice';
});

When(/^je recharge la page$/, async function (this: RetroWorld) {
  await this.page.reload();
});

When(/^je clique sur "([^"]+)"$/, async function (this: RetroWorld, label: string) {
  await this.page.getByRole('button', { name: label, exact: true }).click();
});

When(/^je saisis le titre "([^"]+)" puis je valide$/, async function (this: RetroWorld, title: string) {
  await this.page.getByTestId('board-title-input').fill(title);
  await this.page.getByTestId('create-board-submit').click();
});

Then(/^le membre "([^"]+)" est indiqué comme connecté$/, async function (this: RetroWorld, name: string) {
  await expect
    .poll(async () => this.page.getByTestId('member').filter({ hasText: name }).getAttribute('data-online'))
    .toBe('true');
});

Then(/^les boards s'affichent dans l'ordre "([^"]+)" puis "([^"]+)"$/, async function (this: RetroWorld, first: string, second: string) {
  await expect(this.page.getByTestId('board-card')).toHaveCount(2);
  const titles = await this.page.getByTestId('board-card').allInnerTexts();
  const indexFirst = titles.findIndex((t) => t.includes(first));
  const indexSecond = titles.findIndex((t) => t.includes(second));
  expect(indexFirst).toBeGreaterThanOrEqual(0);
  expect(indexSecond).toBeGreaterThan(indexFirst);
});

Then(/^chaque board affiche sa date de création et une miniature ou un emplacement par défaut$/, async function (this: RetroWorld) {
  const cards = this.page.getByTestId('board-card');
  const count = await cards.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    await expect(cards.nth(i).locator('.board-card__date')).not.toBeEmpty();
    const thumb = cards.nth(i).locator('[data-testid="board-thumbnail"], [data-testid="board-thumbnail-placeholder"]');
    await expect(thumb).toHaveCount(1);
  }
});

Then(/^le board "([^"]+)" affiche une pastille de présence$/, async function (this: RetroWorld, title: string) {
  const card = this.page.locator(`[data-testid="board-card"][data-board-id="${this.boards.get(title)}"]`);
  await expect(card.getByTestId('board-presence')).toBeVisible();
});

Then(/^je suis redirigé vers le board "([^"]+)"$/, async function (this: RetroWorld, title: string) {
  await expect(this.page).toHaveURL(/\/board\/[a-f0-9]{24}$/);
  const board = await findBoardByTitle(title);
  expect(board).not.toBeNull();
  this.boards.set(title, board!._id.toHexString());
});

Then(/^le titre du board s'affiche en haut à gauche$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('board-title')).not.toBeEmpty();
});
