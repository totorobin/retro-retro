import { reactive } from 'vue';

/**
 * Traits laser actifs du board. État local au module (non persisté, hors Pinia — tâche 0012).
 * Un trait disparaît 10 s après la fin du tracé (`endedAt` fourni par le serveur).
 */
export const LASER_LIFETIME_MS = 10_000;

export interface LaserStroke {
  id: number;
  userId: string;
  points: number[];
  endedAt: number | null;
}

export const laserStrokes = reactive<LaserStroke[]>([]);
let nextId = 1;

function activeStroke(userId: string): LaserStroke | undefined {
  return [...laserStrokes].reverse().find((s) => s.userId === userId && s.endedAt === null);
}

export function startStroke(userId: string): LaserStroke {
  const stroke: LaserStroke = { id: nextId++, userId, points: [], endedAt: null };
  laserStrokes.push(stroke);
  return stroke;
}

/** Ajoute des points (`[x1, y1, x2, y2…]`) au trait en cours de l'utilisateur. */
export function appendPoints(userId: string, points: number[]): void {
  const stroke = activeStroke(userId) ?? startStroke(userId);
  stroke.points.push(...points);
}

/** Termine le trait en cours et programme sa disparition 10 s après `timestamp`. */
export function endStroke(userId: string, timestamp: number = Date.now()): void {
  const stroke = activeStroke(userId);
  if (!stroke) return;
  stroke.endedAt = timestamp;
  const delay = Math.max(0, timestamp + LASER_LIFETIME_MS - Date.now());
  setTimeout(() => {
    const index = laserStrokes.findIndex((s) => s.id === stroke.id);
    if (index >= 0) laserStrokes.splice(index, 1);
  }, delay);
}

export function clearStrokes(): void {
  laserStrokes.splice(0);
}
