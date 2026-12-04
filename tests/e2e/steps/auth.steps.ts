import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { RetroWorld } from '../support/world';
import { findUserByGoogleId, trackUserByGoogleId } from '../helpers/dbFixtures';
import { createUser } from '../helpers/dbFixtures';

/** Authentification Google (ADR-0020) : le callback est simulé par POST /api/test/google-login. */

Given(/^(?:que )?je n'ai pas de compte sur l'application$/, async function (this: RetroWorld) {
  const googleId = `google-e2e-${Date.now()}`;
  this.pendingGoogleProfile = { googleId, email: 'nouveau.e2e@example.com', firstName: 'Nouveau', lastName: 'Utilisateur' };
  expect(await findUserByGoogleId(googleId)).toBeNull();
});

Given(/^(?:que )?j'ai déjà un compte lié à mon identifiant Google$/, async function (this: RetroWorld) {
  const googleId = `google-e2e-existing-${Date.now()}`;
  const user = await createUser({ firstName: 'Existant', lastName: 'Compte', googleId, email: 'existant.e2e@example.com' });
  this.users.set('Existant', user);
  this.pendingGoogleProfile = { googleId, email: 'existant.e2e@example.com', firstName: 'Existant', lastName: 'Compte' };
});

When(/^je choisis de me connecter avec mon compte Google$/, async function (this: RetroWorld) {
  await expect(this.page.getByTestId('google-login')).toHaveAttribute('href', '/auth/google');
});

When(/^je m'authentifie avec succès auprès de Google$/, async function (this: RetroWorld) {
  const profile = this.pendingGoogleProfile;
  if (!profile) throw new Error('Aucun profil Google simulé');
  const response = await this.page.request.post('/api/test/google-login', { data: profile });
  expect(response.status()).toBe(204);
  await trackUserByGoogleId(profile.googleId);
  await this.page.goto('/');
});

Then(/^un compte est créé automatiquement avec mon identifiant unique Google$/, async function (this: RetroWorld) {
  const profile = this.pendingGoogleProfile!;
  expect(await findUserByGoogleId(profile.googleId)).not.toBeNull();
});

Then(/^mes informations \(nom, prénom, email\) sont récupérées depuis Google$/, async function (this: RetroWorld) {
  const profile = this.pendingGoogleProfile!;
  const user = await findUserByGoogleId(profile.googleId);
  expect(user).toMatchObject({ email: profile.email, firstName: profile.firstName, lastName: profile.lastName });
});

Then(/^je suis redirigé vers l'invitation à rejoindre ou créer une Squad$/, async function (this: RetroWorld) {
  await expect(this.page).toHaveURL(/\/onboarding$/);
});

Then(/^je suis connecté avec succès à mon compte existant$/, async function (this: RetroWorld) {
  const profile = this.pendingGoogleProfile!;
  const response = await this.page.request.get('/api/me');
  expect(response.status()).toBe(200);
  const me = (await response.json()) as { id: string; email: string };
  expect(me.id).toBe((await findUserByGoogleId(profile.googleId))?._id.toHexString());
  expect(me.email).toBe(profile.email);
});

Then(/^je suis redirigé vers ma Squad par défaut ou la page d'accueil$/, async function (this: RetroWorld) {
  await expect(this.page).toHaveURL(/\/(onboarding|squad\/[a-f0-9]{24})$/);
});

Then(/^ma session est fermée$/, async function (this: RetroWorld) {
  // La redirection vers /login n'a lieu qu'après la réponse de POST /auth/logout.
  await expect(this.page).toHaveURL(/\/login/);
  await expect.poll(async () => (await this.page.request.get('/api/me')).status()).toBe(401);
});
