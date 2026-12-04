import type { AppSocket } from './types';

/** Enveloppe un handler : toute erreur métier est renvoyée au client via `error:action`. */
export function safeHandler<P>(socket: AppSocket, handler: (payload: P) => Promise<void> | void) {
  return async (payload: P): Promise<void> => {
    try {
      await handler(payload);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur inattendue';
      socket.emit('error:action', { message });
    }
  };
}
