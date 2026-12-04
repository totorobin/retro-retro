import { After, AfterAll, Before, BeforeAll, setDefaultTimeout } from '@cucumber/cucumber';
import type { RetroWorld } from './world';
import { closeBrowser, launchBrowser } from './browser';
import { cleanupTracked, closeDb, connectDb } from '../helpers/dbFixtures';

setDefaultTimeout(30_000);

BeforeAll(async () => {
  await connectDb();
  await launchBrowser();
});

AfterAll(async () => {
  await closeBrowser();
  await closeDb();
});

Before(function (this: RetroWorld) {
  this.users.clear();
  this.squads.clear();
  this.boards.clear();
  this.pendingGoogleProfile = null;
});

After(async function (this: RetroWorld) {
  await this.closeAll();
  await cleanupTracked();
});
