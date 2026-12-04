/** Configuration des tests E2E : URL de la webapp (proxy vers l'API) et base MongoDB. */
export const BASE_URL = process.env.E2E_BASE_URL ?? 'http://localhost:3000';
export const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/retro-retro';
export const HEADLESS = process.env.E2E_HEADED !== '1';
