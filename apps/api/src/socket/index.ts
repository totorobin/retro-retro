import type { IncomingMessage, Server as HttpServer, ServerResponse } from 'node:http';
import passport from 'passport';
import { Server } from 'socket.io';
import { env } from '../config/env';
import { sessionMiddleware } from '../config/session';
import { mockAuth } from '../middlewares/mockAuth';
import { toPublicUser } from '../services/mappers';
import { setIo } from './broadcast';
import { registerBoardHandlers } from './boardHandlers';
import { registerElementHandlers } from './elementHandlers';
import { registerPresentationHandlers } from './presentationHandlers';
import { registerSquadHandlers } from './squadHandlers';
import type { AppServer, AppSocket, ClientToServerEvents, ServerToClientEvents, SocketData } from './types';

type EngineMiddleware = (req: IncomingMessage, res: ServerResponse, next: (err?: unknown) => void) => void;

/** Réutilise les middlewares Express (session, Passport) sur le handshake Socket.io. */
const asEngineMiddleware = (middleware: unknown) => middleware as EngineMiddleware;

export function attachSocket(httpServer: HttpServer): AppServer {
  const io: AppServer = new Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>(
    httpServer,
    { cors: { origin: env.webappUrl, credentials: true } },
  );
  setIo(io);

  for (const middleware of [sessionMiddleware, mockAuth, passport.initialize(), passport.session()]) {
    io.engine.use(asEngineMiddleware(middleware));
  }

  io.use((socket, next) => {
    const user = (socket.request as IncomingMessage & { user?: Express.User }).user;
    if (!user) {
      next(new Error('unauthorized'));
      return;
    }
    socket.data.user = toPublicUser(user);
    next();
  });

  io.on('connection', (socket: AppSocket) => {
    registerSquadHandlers(socket);
    registerBoardHandlers(socket);
    registerElementHandlers(socket);
    registerPresentationHandlers(socket);
  });

  return io;
}
