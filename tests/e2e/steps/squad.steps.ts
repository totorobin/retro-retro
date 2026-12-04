import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { createUser, findSquadById, trackSquad } from '../helpers/dbFixtures';
import { ensureAlice, ensureSquad } from './common.steps';

/** Tâche 0005 : création, rejoindre via lien, bascule entre squads. */

When(/^je saisis le nom "([^"]+)"$/, async function (this: RetroWorld, name: string) {
  await this.page.locator('#squad-name').fill(name);
});

When(/^je valide la création$/, async function (this: RetroWorld) {
  await this.page.getByRole('button', { name: 'Créer la squad' }).click();
  // La création redirige vers la page d'accueil de la nouvelle squad : on attend la réponse de l'API.
  await expect(this.page).toHaveURL(/\/squad\/[a-f0-9]{24}$/);
});

Then(/^une nouvelle Squad nommée "([^"]+)" est créée$/, async function (this: RetroWorld, name: string) {
  const squadId = /\/squad\/([a-f0-9]{24})$/.exec(this.page.url())?.[1];
  if (!squadId) throw new Error(`Identifiant de squad absent de l'URL : ${this.page.url()}`);
  trackSquad(squadId);
  const squad = await findSquadById(squadId);
  expect(squad?.name).toBe(name);
  this.squads.set(name, squadId);
});

Then(/^je suis l'administrateur de cette Squad$/, async function (this: RetroWorld) {
  const squadId = [...this.squads.values()].at(-1)!;
  const squad = await findSquadById(squadId);
  expect(squad?.adminId.toHexString()).toBe(this.actor('Alice').id);
});

Given(/^(?:que )?(?:qu')?une squad "([^"]+)" existe dont Bob est administrateur$/, async function (this: RetroWorld, name: string) {
  if (!this.users.has('Bob')) this.users.set('Bob', await createUser({ firstName: 'Bob', lastName: 'Durand' }));
  await ensureSquad(this, name, 'Bob');
  await ensureAlice(this);
});

When(/^je navigue sur l'URL d'invitation de la Squad "([^"]+)"$/, async function (this: RetroWorld, name: string) {
  await this.page.goto(`/?squadId=${this.squads.get(name)}`);
  await expect(this.page).toHaveURL(new RegExp(`/squad/${this.squads.get(name)}$`));
});

Then(/^je rejoins automatiquement la Squad "([^"]+)" en tant que membre$/, async function (this: RetroWorld, name: string) {
  const aliceId = this.actor('Alice').id;
  await expect
    .poll(async () => {
      const squad = await findSquadById(this.squads.get(name)!);
      return squad?.members.find((m: { userId: { toHexString(): string } }) => m.userId.toHexString() === aliceId)?.role;
    })
    .toBe('member');
});

Given(/^(?:que )?je suis connecté et membre de "([^"]+)" et "([^"]+)"$/, async function (this: RetroWorld, first: string, second: string) {
  await ensureAlice(this);
  await ensureSquad(this, first, 'Alice');
  if (!this.users.has('Bob')) this.users.set('Bob', await createUser({ firstName: 'Bob', lastName: 'Durand' }));
  await ensureSquad(this, second, 'Bob', ['Alice']);
});

When(/^je sélectionne "([^"]+)" dans la liste des squads$/, async function (this: RetroWorld, name: string) {
  await this.page.getByTestId('squad-switch').filter({ hasText: name }).click();
});

