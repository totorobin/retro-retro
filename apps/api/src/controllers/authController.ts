import type { NextFunction, Request, Response } from 'express';
import passport from 'passport';
import { env } from '../config/env';
import { isObjectId } from '../utils/ids';

/** Mémorise la destination d'après-connexion (`?boardId=` ou `?squadId=`), validée au format ObjectId. */
export function rememberReturnTo(req: Request, _res: Response, next: NextFunction): void {
  const { boardId, squadId } = req.query;
  if (typeof boardId === 'string' && isObjectId(boardId)) {
    req.session.returnTo = `/?boardId=${boardId}`;
  } else if (typeof squadId === 'string' && isObjectId(squadId)) {
    req.session.returnTo = `/?squadId=${squadId}`;
  }
  next();
}

/** Sans GOOGLE_CLIENT_ID, la stratégie Google n'existe pas : on renvoie vers la connexion avec un message. */
const googleDisabled = (res: Response) => res.redirect(`${env.webappUrl}/login?error=google-disabled`);

const startGoogleAuth = passport.authenticate('google', { scope: ['profile', 'email'] });

export function startGoogleLogin(req: Request, res: Response, next: NextFunction): void {
  if (!env.googleClientId) return googleDisabled(res);
  startGoogleAuth(req, res, next);
}

/**
 * Callback Google : `returnTo` est lu AVANT `req.logIn`, car Passport régénère la session à la connexion.
 */
export function googleCallback(req: Request, res: Response, next: NextFunction): void {
  if (!env.googleClientId) return googleDisabled(res);
  const returnTo = req.session.returnTo ?? '/';
  passport.authenticate('google', (error: unknown, user: Express.User | false) => {
    if (error || !user) {
      res.redirect(`${env.webappUrl}/login`);
      return;
    }
    req.logIn(user, (loginError) => {
      if (loginError) {
        next(loginError);
        return;
      }
      res.redirect(`${env.webappUrl}${returnTo}`);
    });
  })(req, res, next);
}

export function logout(req: Request, res: Response, next: NextFunction): void {
  req.logout((error) => {
    if (error) {
      next(error);
      return;
    }
    res.clearCookie('mock_user_id', { path: '/' });
    req.session.destroy(() => {
      res.status(204).end();
    });
  });
}
