import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { createSquad, createUser, trackSquad } from '../helpers/dbFixtures';

/** Étapes génériques partagées par plusieurs fonctionnalités. */

export async function ensureAlice(world: RetroWorld): Promise<void> {
  if (!world.users.has('Alice')) {
    world.users.set('Alice', await createUser({ firstName: 'Alice', lastName: 'Martin' }));
  }
  if (!world.pages.has('Alice')) await world.openActor('Alice');
}

export async function ensureSquad(world: RetroWorld, name: string, adminName: string, memberNames: string[] = []): Promise<string> {
  const existing = world.squads.get(name);
  if (existing) return existing;
  const id = await createSquad({
    name,
    adminId: world.actor(adminName).id,
    memberIds: memberNames.map((member) => world.actor(member).id),
  });
  trackSquad(id);
  world.squads.set(name, id);
  return id;
}

Given(/^(?:que )?je suis connecté à l'application$/, async function (this: RetroWorld) {
  await ensureAlice(this);
  await expect.poll(async () => (await this.page.request.get('/api/me')).status()).toBe(200);
});

Given(/^(?:que )?je suis sur la page de connexion$/, async function (this: RetroWorld) {
  await this.openAnonymous();
  await this.page.goto('/login');
});

Given(/^(?:que )?je suis sur la page de création de Squad$/, async function (this: RetroWorld) {
  await ensureAlice(this);
  await this.page.goto('/onboarding');
});

Given(/^(?:que )?je suis sur la page d'accueil d'une squad$/, async function (this: RetroWorld) {
  await ensureAlice(this);
  const squadId = await ensureSquad(this, 'Squad Test', 'Alice');
  await this.page.goto(`/squad/${squadId}`);
  await expect(this.page.getByTestId('header-title')).toHaveText('Squad Test');
});

Given(/^(?:que )?je suis sur la page d'accueil de la "([^"]+)"$/, async function (this: RetroWorld, name: string) {
  await ensureAlice(this);
  const squadId = this.squads.get(name);
  if (!squadId) throw new Error(`Squad inconnue : ${name}`);
  await this.page.goto(`/squad/${squadId}`);
  await expect(this.page.getByTestId('header-title')).toHaveText(name);
});

When("j'ouvre le menu burger de l'entête", async function (this: RetroWorld) {
  await this.page.getByTestId('burger-button').click();
  await expect(this.page.getByTestId('burger-menu')).toBeVisible();
});

When(/^(?:et )?(?:que )?je sélectionne "([^"]+)"$/, async function (this: RetroWorld, label: string) {
  // Menu burger (libellé exact), sinon option de pastille (smiley ou symbole).
  const menuItem = this.page.getByRole('button', { name: label, exact: true });
  if (await menuItem.count()) {
    await menuItem.first().click();
    return;
  }
  const option = this.page.locator(`[data-emoji="${label}"], [data-symbol="${label}"]`);
  await option.first().click();
});

Then(/^je suis redirigé vers la page de connexion$/, async function (this: RetroWorld) {
  await expect(this.page).toHaveURL(/\/login/);
});

Then(/^je suis redirigé vers la page d'accueil de la (?:Squad )?"([^"]+)"$/, async function (this: RetroWorld, name: string) {
  const squadId = this.squads.get(name);
  if (!squadId) throw new Error(`Squad inconnue : ${name}`);
  await expect(this.page).toHaveURL(new RegExp(`/squad/${squadId}$`));
  await expect(this.page.getByTestId('header-title')).toHaveText(name);
});

Then(/^le nom de la squad s'affiche dans l'entête$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('header-title')).not.toHaveText('');
});

Then(/^la liste des membres est visible$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('member-list')).toBeVisible();
  await expect(this.page.getByTestId('member').first()).toBeVisible();
});

Given(/^(?:que )?le navigateur est en mode sombre$/, async function (this: RetroWorld) {
  await this.page.emulateMedia({ colorScheme: 'dark' });
});
