import { shallowReactive } from 'vue';

/**
 * Cache des images chargées pour Konva : `v-image` attend un élément HTMLImageElement déjà chargé.
 * Le chargement est signalé par la réactivité (l'élément apparaît dès qu'il est prêt).
 */
const cache = shallowReactive<Record<string, HTMLImageElement | null>>({});

export function imageFor(url: string): HTMLImageElement | null {
  if (!(url in cache)) {
    const image = new window.Image();
    cache[url] = null;
    image.onload = () => {
      cache[url] = image;
    };
    image.src = url;
  }
  return cache[url];
}
