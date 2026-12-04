import { Router } from 'express';
import * as boards from '../controllers/boardController';
import * as elements from '../controllers/elementController';

export const boardRoutes = Router();

boardRoutes.post('/', boards.create);
boardRoutes.get('/:boardId', boards.show);
boardRoutes.post('/:boardId/join', boards.join);
boardRoutes.patch('/:boardId/mode', boards.changeMode);
boardRoutes.post('/:boardId/thumbnail', boards.thumbnail);
boardRoutes.post('/:boardId/elements', elements.create);
