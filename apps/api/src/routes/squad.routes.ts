import { Router } from 'express';
import * as squads from '../controllers/squadController';

export const squadRoutes = Router();

squadRoutes.post('/', squads.create);
squadRoutes.get('/:squadId', squads.show);
squadRoutes.post('/:squadId/join', squads.join);
squadRoutes.delete('/:squadId/members/me', squads.leave);
squadRoutes.get('/:squadId/boards', squads.boards);
