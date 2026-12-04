import { api } from '../api';
import type { ShapeGeometry } from './useShapeDraft';
import type { PolygonGeometry } from './usePolygonDraft';
import { useBoardStore } from '../stores/board';

/** Enregistre une forme créée sur le canevas (REST), puis l'ajoute localement (tâches 0010, 0014, 0015). */
const DEFAULT_STYLE = {
  fillColor: '#4169e1',
  fillOpacity: 0.3,
  strokeColor: null,
  strokeWidth: 2,
  postitDefaultColor: '',
};

export function useShapePersistence() {
  const boardStore = useBoardStore();

  async function create(payload: Record<string, unknown>): Promise<void> {
    if (!boardStore.board) return;
    const created = await api.createElement(boardStore.board.id, { type: 'SHAPE', ...DEFAULT_STYLE, ...payload });
    boardStore.upsertElement(created);
    // Après création, la forme est sélectionnée : son panneau de propriétés s'affiche (tâche 0010).
    boardStore.select(created.id);
  }

  return {
    rectangleOrCircle: (g: ShapeGeometry) => create({ ...g }),
    polygon: (g: PolygonGeometry) => create({ shapeType: 'polygon', x: g.x, y: g.y, points: g.points, width: 0, height: 0 }),
  };
}
