import type { Request, Response } from 'express';
import { badRequest } from '../utils/httpError';

/** Renvoie l'URL publique du fichier image stocké dans `uploads/images` (ADR-0013). */
export function uploadImage(req: Request, res: Response): void {
  if (!req.file) throw badRequest('Aucun fichier reçu');
  res.status(201).json({ url: `/uploads/images/${req.file.filename}` });
}
