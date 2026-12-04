import { Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';

/** Tâche 0003 : thème clair / sombre (attribut data-theme et préférence mémorisée). */

Then(/^le thème sombre est actif$/, async function (this: RetroWorld) {
  await expect(this.page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

Then(/^le thème clair est actif$/, async function (this: RetroWorld) {
  await expect(this.page.locator('html')).toHaveAttribute('data-theme', 'light');
});

Then(/^la préférence "([^"]+)" est enregistrée dans le stockage local$/, async function (this: RetroWorld, value: string) {
  const stored = await this.page.evaluate(() => localStorage.getItem('retro-theme'));
  expect(stored).toBe(value);
});

Then(/^aucun thème forcé n'est appliqué$/, async function (this: RetroWorld) {
  const forced = await this.page.evaluate(() => document.documentElement.dataset.theme ?? null);
  expect(forced).toBeNull();
});

Then(/^le fond de page est sombre$/, async function (this: RetroWorld) {
  await expect
    .poll(async () => this.page.evaluate(() => getComputedStyle(document.body).backgroundColor))
    .toBe('rgb(18, 20, 27)');
});
