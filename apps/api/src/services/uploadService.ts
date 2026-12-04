import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env';
import { badRequest } from '../utils/httpError';

/** Taille maximale d'un fichier (ADR-0013 : limite de 5 Mo). */
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

const PNG_DATA_URL = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/;

/** Enregistre la miniature d'un board (PNG encodé en data URL) et renvoie son URL publique. */
export async function saveThumbnail(boardId: string, dataUrl: string): Promise<string> {
  const match = PNG_DATA_URL.exec(dataUrl);
  if (!match) throw badRequest('Miniature invalide : PNG attendu en data URL');
  const buffer = Buffer.from(match[1], 'base64');
  if (buffer.byteLength > MAX_FILE_BYTES) throw badRequest('Miniature trop volumineuse');
  const dir = path.join(env.uploadsDir, 'thumbnails');
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, `${boardId}.png`), buffer);
  return `/uploads/thumbnails/${boardId}.png?v=${Date.now()}`;
}
