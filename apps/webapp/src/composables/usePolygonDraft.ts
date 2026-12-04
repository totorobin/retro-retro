import { ref } from 'vue';

/** Tracé point par point d'un polygone irrégulier (tâche 0015). Coordonnées absolues du canevas. */
const CLOSE_DISTANCE_PX = 10;
const MIN_POINTS = 3;

export interface PolygonGeometry {
  x: number;
  y: number;
  points: number[];
}

/** Convertit des sommets absolus en (x, y) de référence + sommets relatifs (format stocké). */
export function toPolygonGeometry(absolute: number[]): PolygonGeometry {
  const xs = absolute.filter((_, i) => i % 2 === 0);
  const ys = absolute.filter((_, i) => i % 2 === 1);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  const points = absolute.map((value, i) => (i % 2 === 0 ? value - x : value - y));
  return { x, y, points };
}

export function usePolygonDraft(scale: () => number, persist: (geometry: PolygonGeometry) => Promise<void>) {
  const vertices = ref<number[]>([]);
  const cursor = ref<{ x: number; y: number } | null>(null);
  let previousDown: { x: number; y: number } | null = null;
  let repeatedDown = false;

  function finish(): void {
    const absolute = [...vertices.value];
    const trimmed = removeDuplicateTail(absolute);
    vertices.value = [];
    cursor.value = null;
    previousDown = null;
    if (trimmed.length / 2 < MIN_POINTS) return;
    void persist(toPolygonGeometry(trimmed));
  }

  return {
    vertices,
    cursor,
    /** Ajoute un sommet ; cliquer près du premier sommet (≥ 3 sommets) ferme le polygone. */
    addPoint(point: { x: number; y: number }): void {
      // Un double-clic de fin ferme le polygone seulement si les deux clics sont au même endroit.
      repeatedDown = previousDown !== null && Math.hypot(point.x - previousDown.x, point.y - previousDown.y) * scale() < 3;
      previousDown = point;
      const first = vertices.value.slice(0, 2);
      if (vertices.value.length >= 2 * MIN_POINTS && first.length === 2) {
        const distance = Math.hypot(point.x - first[0], point.y - first[1]) * scale();
        if (distance < CLOSE_DISTANCE_PX) {
          finish();
          return;
        }
      }
      vertices.value = [...vertices.value, point.x, point.y];
    },
    moveCursor(point: { x: number; y: number }): void {
      if (vertices.value.length) cursor.value = point;
    },
    /** Double-clic : ferme le polygone en cours si le double-clic est sur le dernier sommet. */
    close(): void {
      if (repeatedDown) finish();
      repeatedDown = false;
    },
    cancel(): void {
      vertices.value = [];
      cursor.value = null;
      previousDown = null;
    },
    isDrawing: () => vertices.value.length > 0,
  };
}

/** Retire le sommet dupliqué laissé par le double-clic (deux clics au même endroit). */
function removeDuplicateTail(points: number[]): number[] {
  const result = [...points];
  while (result.length >= 4) {
    const n = result.length;
    if (Math.hypot(result[n - 2] - result[n - 4], result[n - 1] - result[n - 3]) < 3) {
      result.splice(n - 2, 2);
    } else {
      break;
    }
  }
  return result;
}
