import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { canvasState } from '../helpers/canvas';
import { createBoard, findBoardElements, trackBoard } from '../helpers/dbFixtures';
import { ensureAlice, ensureSquad } from './common.steps';

/** Tâches 0007 (mode Présentation) et 0012 (trait laser). Les post-its et pastilles suivent (0016, 0021). */

const TOOL_TESTIDS: Record<string, string> = {
  'Trait laser': 'tool-laser',
  'Post-it': 'tool-postit',
};

Given(/^(?:que )?j'accède à un board en mode "Présentation"$/, async function (this: RetroWorld) {
  await ensureAlice(this);
  const squadId = await ensureSquad(this, 'Squad Test', 'Alice');
  const boardId = await createBoard({ title: 'Rétro Test', squadId, ownerId: this.actor('Alice').id, mode: 'presentation' });
  trackBoard(boardId);
  this.boards.set('Rétro Test', boardId);
  await this.page.goto(`/board/${boardId}`);
  await expect(this.page.getByTestId('toolbar-left')).toHaveAttribute('data-mode', 'presentation');
});

When(/^(?:que )?je sélectionne l'outil "([^"]+)"$/, async function (this: RetroWorld, label: string) {
  const testId = TOOL_TESTIDS[label];
  if (!testId) throw new Error(`Outil non géré : ${label}`);
  await this.page.getByTestId(testId).click();
  await expect(this.page.getByTestId(testId)).toHaveAttribute('aria-pressed', 'true');
});

When(/^(?:que )?je trace une ligne sur le board$/, async function (this: RetroWorld) {
  const s = await canvasState(this.page);
  const start = { x: s.left + 300, y: s.top + 300 };
  await this.page.mouse.move(start.x, start.y);
  await this.page.mouse.down();
  await this.page.mouse.move(start.x + 200, start.y + 40, { steps: 25 });
  await this.page.mouse.up();
});

Then(/^la ligne est visible temporairement par tous les participants$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('board-canvas')).toHaveAttribute('data-laser-count', '1');
  await expect(this.pages.get('Bob')!.getByTestId('board-canvas')).toHaveAttribute('data-laser-count', '1');
});

Then(/^la ligne s'efface automatiquement au bout de 10 secondes$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('board-canvas')).toHaveAttribute('data-laser-count', '0', { timeout: 15_000 });
  await expect(this.pages.get('Bob')!.getByTestId('board-canvas')).toHaveAttribute('data-laser-count', '0', { timeout: 15_000 });
});

Then(/^le board ne compte aucun trait laser$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('board-canvas')).toHaveAttribute('data-laser-count', '0');
});

Then(/^aucun élément n'est enregistré en base de données pour ce trait$/, async function (this: RetroWorld) {
  expect(await findBoardElements(this.boards.get('Rétro Test')!)).toHaveLength(0);
});
