import { Router } from 'express';
import * as elements from '../controllers/elementController';

export const elementRoutes = Router();

elementRoutes.patch('/:elementId', elements.update);
