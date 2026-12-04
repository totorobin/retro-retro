import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError';

type StatusError = Error & { status?: number };

export function errorHandler(err: StatusError, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof HttpError || typeof err.status === 'number') {
    res.status(err.status ?? 400).json({ message: err.message });
    return;
  }
  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur' });
}
