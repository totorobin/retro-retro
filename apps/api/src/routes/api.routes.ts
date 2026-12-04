import { Router } from 'express';
import { requireAuth } from '../middlewares/requireAuth';
import { currentUser, myOnboardingSquads } from '../controllers/meController';
import { boardRoutes } from './board.routes';
import { elementRoutes } from './element.routes';
import { squadRoutes } from './squad.routes';
import { uploadRoutes } from './upload.routes';

export const apiRoutes = Router();

apiRoutes.use(requireAuth);
apiRoutes.get('/me', currentUser);
apiRoutes.get('/users/me/squads', myOnboardingSquads);
apiRoutes.use('/squads', squadRoutes);
apiRoutes.use('/boards', boardRoutes);
apiRoutes.use('/elements', elementRoutes);
apiRoutes.use('/upload', uploadRoutes);
