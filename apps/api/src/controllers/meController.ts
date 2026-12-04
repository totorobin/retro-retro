import type { Request, Response } from 'express';
import { listUserSquads } from '../services/squadService';

export function currentUser(req: Request, res: Response): void {
  res.json(req.user);
}

export async function myOnboardingSquads(req: Request, res: Response): Promise<void> {
  res.json(await listUserSquads(req.user!.id));
}
