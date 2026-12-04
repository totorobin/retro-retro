import type { Request, Response } from 'express';
import type { Profile } from 'passport-google-oauth20';
import { findOrCreateFromGoogle } from '../services/userService';
import { badRequest } from '../utils/httpError';

/**
 * Simule la fin du flux Google (ADR-0020) pour les tests E2E : exécute la même logique de création /
 * mise à jour de compte que le callback OAuth, puis ouvre la session. Désactivé en production.
 */
export async function simulateGoogleLogin(req: Request, res: Response): Promise<void> {
  const { googleId, email, firstName, lastName } = (req.body ?? {}) as Record<string, string | undefined>;
  if (!googleId || !email) throw badRequest('googleId et email sont obligatoires');
  const profile = {
    id: googleId,
    emails: [{ value: email }],
    name: { givenName: firstName ?? '', familyName: lastName ?? '' },
    photos: [],
  } as unknown as Profile;
  const user = await findOrCreateFromGoogle(profile);
  await new Promise<void>((resolve, reject) => req.logIn(user, (error) => (error ? reject(error) : resolve())));
  res.status(204).end();
}
