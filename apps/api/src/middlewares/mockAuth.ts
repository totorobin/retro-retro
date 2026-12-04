import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { isObjectId } from '../utils/ids';

/**
 * Mock de session pour les tests E2E (ADR-0020).
 * Actif uniquement hors production : si `mock_user_id` est fourni (cookie, en-tête ou paramètre),
 * restaure `req.session.passport.user` pour que Passport reconnaisse l'utilisateur.
 */
export function readMockUserId(req: Request | { headers: Record<string, unknown>; url?: string }): string | null {
  const fromHeader = req.headers['x-mock-user-id'];
  if (typeof fromHeader === 'string') return fromHeader;
  const cookie = String(req.headers.cookie ?? '');
  const fromCookie = /(?:^|;\s*)mock_user_id=([^;]+)/.exec(cookie)?.[1];
  if (fromCookie) return decodeURIComponent(fromCookie);
  const fromQuery = new URL(req.url ?? '/', 'http://localhost').searchParams.get('mock_user_id');
  return fromQuery;
}

export function mockAuth(req: Request, _res: Response, next: NextFunction): void {
  if (!env.isMockAuthEnabled || !req.session) {
    next();
    return;
  }
  const userId = readMockUserId(req);
  if (userId && isObjectId(userId) && req.session.passport?.user !== userId) {
    req.session.passport = { user: userId };
  }
  next();
}
