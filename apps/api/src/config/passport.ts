import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import type { User } from '@retro/shared-types';
import { env } from './env';
import { findOrCreateFromGoogle, findUserById } from '../services/userService';

export function configurePassport(): void {
  passport.serializeUser((user, done) => done(null, (user as User).id));
  passport.deserializeUser((id: string, done) => {
    findUserById(id)
      .then((user) => done(null, user ?? false))
      .catch((error: unknown) => done(error));
  });

  if (!env.googleClientId) {
    console.warn('GOOGLE_CLIENT_ID absent : la connexion Google est désactivée');
    return;
  }
  passport.use(
    new GoogleStrategy(
      { clientID: env.googleClientId, clientSecret: env.googleClientSecret, callbackURL: env.callbackUrl },
      (_accessToken, _refreshToken, profile, done) => {
        findOrCreateFromGoogle(profile)
          .then((user) => done(null, user))
          .catch((error: unknown) => done(error as Error));
      },
    ),
  );
}
