import { getSocket } from '../services/socket';
import { appendPoints, endStroke, startStroke } from './laserStrokes';

const LASER_INTERVAL_MS = 33;

/**
 * Tracé du trait laser : points ajoutés localement et envoyés en flux (~30 fps), non persistés.
 * `boardId` et `userId` sont lus au moment de chaque action.
 */
export function useLaserDrawing(boardId: () => string | null, userId: () => string | null) {
  let drawing = false;
  let pending: number[] = [];
  let timer: ReturnType<typeof setInterval> | null = null;

  function flush(): void {
    const board = boardId();
    if (!pending.length || !board) return;
    getSocket().emit('laser:draw', { boardId: board, points: pending });
    pending = [];
  }

  return {
    isDrawing: () => drawing,
    start(point: { x: number; y: number }): void {
      const me = userId();
      if (!me || !boardId()) return;
      drawing = true;
      startStroke(me);
      appendPoints(me, [point.x, point.y]);
      pending = [point.x, point.y];
      timer = setInterval(flush, LASER_INTERVAL_MS);
    },
    move(point: { x: number; y: number }): void {
      const me = userId();
      if (me) appendPoints(me, [point.x, point.y]);
      pending.push(point.x, point.y);
    },
    stop(): void {
      if (!drawing) return;
      drawing = false;
      if (timer) clearInterval(timer);
      timer = null;
      flush();
      const me = userId();
      const board = boardId();
      if (me && board) {
        getSocket().emit('laser:end', { boardId: board });
        endStroke(me);
      }
    },
  };
}
