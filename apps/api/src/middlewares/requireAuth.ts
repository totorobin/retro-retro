import type { NextFunction, Request, Response } from 'express';

/** Protège les routes : 401 si aucune session valide (task 0002). */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (req.isAuthenticated()) {
    next();
    return;
  }
  res.status(401).json({ message: 'Authentification requise' });
}
