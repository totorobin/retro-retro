import { Types } from 'mongoose';

export const isObjectId = (value: unknown): value is string =>
  typeof value === 'string' && Types.ObjectId.isValid(value) && String(new Types.ObjectId(value)) === value;

/** Convertit une chaîne en ObjectId après validation (lève une erreur HTTP 400 sinon). */
export function toObjectId(value: unknown, label = 'identifiant'): Types.ObjectId {
  if (!isObjectId(value)) {
    throw Object.assign(new Error(`${label} invalide`), { status: 400 });
  }
  return new Types.ObjectId(value);
}
