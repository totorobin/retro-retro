import session from 'express-session';
import MongoStore from 'connect-mongo';
import { env } from './env';

/** Sessions persistées dans MongoDB (tâche 0002). Instance partagée par Express et Socket.io. */
export const sessionMiddleware = session({
  secret: env.sessionSecret,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: env.mongodbUri, collectionName: 'sessions' }),
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
});
