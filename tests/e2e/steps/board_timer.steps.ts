import { Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';

/** Tâche 0013 : minuteur partagé (création, décompte, expiration, contrôles propriétaire). */

When(/^(?:que )?je configure un timer de (\d+) minute(?:s)? et (\d+) secondes$/, async function (this: RetroWorld, minutes: string, seconds: string) {
  await this.page.getByTestId('timer-minutes').fill(String(minutes));
  await this.page.getByTestId('timer-seconds').fill(String(seconds));
  await this.page.getByTestId('timer-start').click();
});

When(/^(?:que )?je crée un timer de (\d+) minute(?:s)? et (\d+) secondes$/, async function (this: RetroWorld, minutes: string, seconds: string) {
  await this.page.getByTestId('burger-button').click();
  await this.page.getByRole('button', { name: 'Créer un timer', exact: true }).click();
  await this.page.getByTestId('timer-minutes').fill(String(minutes));
  await this.page.getByTestId('timer-seconds').fill(String(seconds));
  await this.page.getByTestId('timer-start').click();
  await expect(this.page.getByTestId('timer-overlay')).toBeVisible();
});

When(/^(?:que )?j'attends (\d+) secondes$/, async function (this: RetroWorld, seconds: string) {
  await this.page.waitForTimeout(Number(seconds) * 1000);
});

When(/^(?:que )?je mets le minuteur en pause$/, async function (this: RetroWorld) {
  await this.page.getByTestId('timer-pause').click();
});

When(/^(?:que )?je reprends le minuteur$/, async function (this: RetroWorld) {
  await this.page.getByTestId('timer-resume').click();
});

When(/^(?:que )?j'arrête le minuteur$/, async function (this: RetroWorld) {
  await this.page.getByTestId('timer-stop').click();
});

Then(/^le minuteur est affiché en haut au centre du board$/, async function (this: RetroWorld) {
  const overlay = this.page.getByTestId('timer-overlay');
  await expect(overlay).toBeVisible();
  const box = await overlay.boundingBox();
  const viewport = this.page.viewportSize()!;
  expect(Math.abs(box!.x + box!.width / 2 - viewport.width / 2)).toBeLessThan(viewport.width * 0.1);
  expect(box!.y).toBeLessThan(viewport.height * 0.2);
});

Then(/^pour "([^"]+)", le minuteur est affiché en haut au centre du board$/, async function (this: RetroWorld, name: string) {
  await expect(this.pages.get(name)!.getByTestId('timer-overlay')).toBeVisible();
});

Then(/^pour "([^"]+)", les boutons de contrôle du minuteur ne sont pas visibles$/, async function (this: RetroWorld, name: string) {
  await expect(this.pages.get(name)!.getByTestId('timer-pause')).toHaveCount(0);
  await expect(this.pages.get(name)!.getByTestId('timer-stop')).toHaveCount(0);
});

Then(/^le minuteur affiche "([^"]+)"$/, async function (this: RetroWorld, display: string) {
  await expect(this.page.getByTestId('timer-display')).toHaveText(display);
  await expect(this.page.getByTestId('timer-overlay')).toHaveAttribute('data-status', 'expired');
});

Then(/^le minuteur est en pause$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('timer-overlay')).toHaveAttribute('data-status', 'paused');
});

Then(/^le minuteur est en cours$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('timer-overlay')).toHaveAttribute('data-status', 'running');
});

Then(/^le minuteur disparaît pour tous les participants$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('timer-overlay')).toHaveCount(0);
  await expect(this.pages.get('Bob')!.getByTestId('timer-overlay')).toHaveCount(0);
});
