import type { Request, Response } from 'express';
import { badRequest } from '../utils/httpError';
import { toObjectId } from '../utils/ids';
import { listSquadBoards } from '../services/boardService';
import { assertMember, createSquad, joinSquad, leaveSquad } from '../services/squadService';

const param = (req: Request, name: string) => toObjectId(req.params[name], name);

export async function create(req: Request, res: Response): Promise<void> {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!name) throw badRequest('Le nom de la squad est obligatoire');
  res.status(201).json(await createSquad(name.slice(0, 80), req.user!.id));
}

export async function show(req: Request, res: Response): Promise<void> {
  const squadId = param(req, 'squadId');
  res.json(await assertMember(squadId, req.user!.id));
}

export async function join(req: Request, res: Response): Promise<void> {
  res.json(await joinSquad(param(req, 'squadId'), req.user!.id));
}

export async function leave(req: Request, res: Response): Promise<void> {
  await leaveSquad(param(req, 'squadId'), req.user!.id);
  res.status(204).end();
}

export async function boards(req: Request, res: Response): Promise<void> {
  const squadId = param(req, 'squadId');
  await assertMember(squadId, req.user!.id);
  res.json(await listSquadBoards(squadId));
}


