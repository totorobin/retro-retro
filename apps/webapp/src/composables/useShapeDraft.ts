import { ref } from 'vue';

export type DraftKind = 'rectangle' | 'circle';

export interface ShapeGeometry {
  shapeType: DraftKind;
  x: number;
  y: number;
  width: number;
  height: number;
  radiusX: number;
  radiusY: number;
}

interface Draft {
  kind: DraftKind;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  shift: boolean;
}

/** Tracé par glisser-déposer d'une forme (rectangle ou cercle/ovale) — tâches 0010 et 0014. */
const MIN_SIZE_PX = 10;

export function geometryOf(draft: Draft): ShapeGeometry {
  const dx = Math.abs(draft.x1 - draft.x0);
  const dy = Math.abs(draft.y1 - draft.y0);
  const left = Math.min(draft.x0, draft.x1);
  const top = Math.min(draft.y0, draft.y1);
  if (draft.kind === 'rectangle') {
    return { shapeType: 'rectangle', x: left, y: top, width: dx, height: dy, radiusX: 0, radiusY: 0 };
  }
  // Cercle/ovale : (x, y) désigne le centre. Maj force un cercle parfait (rayon égal).
  const size = draft.shift ? Math.max(dx, dy) : null;
  const width = size ?? dx;
  const height = size ?? dy;
  const radiusX = width / 2;
  const radiusY = height / 2;
  return { shapeType: 'circle', x: left + radiusX, y: top + radiusY, width, height, radiusX, radiusY };
}

export function useShapeDraft(scale: () => number, persist: (geometry: ShapeGeometry) => Promise<void>) {
  const draft = ref<Draft | null>(null);

  return {
    draft,
    start(point: { x: number; y: number }, kind: DraftKind): void {
      draft.value = { kind, x0: point.x, y0: point.y, x1: point.x, y1: point.y, shift: false };
    },
    move(point: { x: number; y: number }, shift: boolean): void {
      if (!draft.value) return;
      draft.value = { ...draft.value, x1: point.x, y1: point.y, shift };
    },
    /** Valide le tracé ; annulé si la forme est plus petite que 10 px à l'écran. */
    async finish(): Promise<void> {
      const current = draft.value;
      draft.value = null;
      if (!current) return;
      const geometry = geometryOf(current);
      if (geometry.width * scale() < MIN_SIZE_PX || geometry.height * scale() < MIN_SIZE_PX) return;
      await persist(geometry);
    },
    cancel(): void {
      draft.value = null;
    },
  };
}
