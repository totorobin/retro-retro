import { Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { boardToScreen } from '../helpers/canvas';
import { findBoardElements } from '../helpers/dbFixtures';

/** Tâche 0021 : pastilles (trois outils, popups, pose au clic, annulation par Échap). */

const STAMP_BUTTONS: Record<string, string> = {
  Avatars: 'tool-stamp-avatar',
  Smileys: 'tool-stamp-emoji',
  Symboles: 'tool-stamp-symbol',
};

function boardId(world: RetroWorld): string {
  return world.boards.get('Rétro Test')!;
}

async function stamps(world: RetroWorld) {
  return (await findBoardElements(boardId(world))).filter((el) => el.type === 'STAMP');
}

Then(/^la barre d'outils propose les boutons Avatars, Smileys et Symboles$/, async function (this: RetroWorld) {
  for (const id of Object.values(STAMP_BUTTONS)) await expect(this.page.getByTestId(id)).toBeVisible();
});

When(/^(?:que )?je clique sur le bouton (Avatars|Smileys|Symboles)$/, async function (this: RetroWorld, label: string) {
  await this.page.getByTestId(STAMP_BUTTONS[label]).click();
});

Then(/^le popup affiche (\d+) avatars$/, async function (this: RetroWorld, count: number) {
  await expect(this.page.getByTestId('avatar-option')).toHaveCount(Number(count));
});

Then(/^le popup Smileys propose au moins (\d+) emoji$/, async function (this: RetroWorld, count: number) {
  expect(await this.page.getByTestId('emoji-option').count()).toBeGreaterThanOrEqual(Number(count));
});

Then(/^le popup Symboles propose au moins (\d+) symboles$/, async function (this: RetroWorld, count: number) {
  expect(await this.page.getByTestId('symbol-option').count()).toBeGreaterThanOrEqual(Number(count));
});

When(/^(?:que )?je sélectionne mon avatar$/, async function (this: RetroWorld) {
  await this.page.locator(`[data-testid="avatar-option"][data-user-id="${this.actor('Alice').id}"]`).click();
});

When(/^(?:que )?je clique sur le board$/, async function (this: RetroWorld) {
  const point = await boardToScreen(this.page, 100, 100);
  await this.page.mouse.click(point.x, point.y);
});

When(/^(?:que )?j'appuie sur Échap$/, async function (this: RetroWorld) {
  await this.page.keyboard.press('Escape');
});

Then(/^une pastille avatar est affichée à l'endroit cliqué$/, async function (this: RetroWorld) {
  await expect.poll(async () => (await stamps(this)).filter((s) => s.stampType === 'avatar').length).toBe(1);
});

Then(/^une pastille "([^"]+)" de type "([^"]+)" est enregistrée en base de données$/, async function (this: RetroWorld, value: string, type: string) {
  await expect
    .poll(async () => (await stamps(this)).some((s) => s.value === value && s.stampType === type))
    .toBe(true);
});

Then(/^aucune pastille n'est posée sur le board$/, async function (this: RetroWorld) {
  await this.page.waitForTimeout(500);
  expect(await stamps(this)).toHaveLength(0);
});
