import { Router } from 'express';
import * as auth from '../controllers/authController';

export const authRoutes = Router();

authRoutes.get('/auth/google', auth.rememberReturnTo, auth.startGoogleLogin);
authRoutes.get('/auth/google/callback', auth.googleCallback);
authRoutes.post('/auth/logout', auth.logout);
