import { useBoardStore } from '../stores/board';
import type { useShapeDraft } from './useShapeDraft';
import type { usePolygonDraft } from './usePolygonDraft';
import type { useLaserDrawing } from './useLaserDrawing';

interface CreationDeps {
  shapes: ReturnType<typeof useShapeDraft>;
  polygon: ReturnType<typeof usePolygonDraft>;
  laser: ReturnType<typeof useLaserDrawing>;
  createText: (point: { x: number; y: number }) => Promise<void>;
  createPostit: (point: { x: number; y: number }) => Promise<void>;
  createStamp: (point: { x: number; y: number }) => Promise<void>;
}

/** Dispatch d'un clic gauche vers l'outil actif du mode courant. Renvoie `false` si aucun outil ne l'utilise. */
export function useCreationTools(deps: CreationDeps) {
  const boardStore = useBoardStore();

  return {
    press(point: { x: number; y: number }): boolean {
      const { tool, mode } = boardStore;
      if (tool === 'laser' && mode === 'presentation') {
        deps.laser.start(point);
      } else if (tool === 'postit' && mode === 'presentation') {
        void deps.createPostit(point);
      } else if ((tool === 'avatar' || tool === 'emoji' || tool === 'symbol') && mode === 'presentation' && boardStore.stamp) {
        void deps.createStamp(point);
      } else if (tool === 'text' && mode === 'creation') {
        void deps.createText(point);
      } else if (tool === 'polygon' && mode === 'creation') {
        deps.polygon.addPoint(point);
      } else if ((tool === 'rectangle' || tool === 'circle') && mode === 'creation') {
        deps.shapes.start(point, tool);
      } else {
        return false;
      }
      return true;
    },
  };
}
