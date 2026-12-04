import { Router } from 'express';
import { simulateGoogleLogin } from '../controllers/testAuthController';

/** Routes réservées aux tests E2E (ADR-0020) : montées uniquement hors production. */
export const testRoutes = Router();

testRoutes.post('/test/google-login', simulateGoogleLogin);
