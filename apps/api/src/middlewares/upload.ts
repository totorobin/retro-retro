import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { env } from '../config/env';
import { MAX_FILE_BYTES } from '../services/uploadService';
import { HttpError } from '../utils/httpError';

const imagesDir = path.join(env.uploadsDir, 'images');

/** Upload d'images (JPEG, PNG, GIF…) limité à 5 Mo (ADR-0013). */
export const imageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      mkdirSync(imagesDir, { recursive: true });
      cb(null, imagesDir);
    },
    filename: (_req, file, cb) => cb(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: MAX_FILE_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new HttpError(400, 'Seules les images sont acceptées'));
  },
});
