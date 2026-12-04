import { BoardElementModel } from '../models/boardElement.model';
import { emitToBoard } from '../socket/broadcast';

/** Verrou temporaire d'un post-it (ADR-0012). Libération de sécurité après 5 s sans rafraîchissement. */
export const LOCK_TIMEOUT_MS = 5000;
const releaseTimers = new Map<string, NodeJS.Timeout>();

const timerKey = (elementId: string) => elementId;

function scheduleAutoRelease(boardId: string, elementId: string, userId: string): void {
  clearTimeout(releaseTimers.get(timerKey(elementId)));
  const timer = setTimeout(() => {
    releaseTimers.delete(timerKey(elementId));
    void releaseLock(boardId, elementId, userId);
  }, LOCK_TIMEOUT_MS);
  releaseTimers.set(timerKey(elementId), timer);
}

/** Tente de verrouiller le post-it. Renvoie `false` si un autre utilisateur le tient. */
export async function acquireLock(boardId: string, elementId: string, userId: string): Promise<boolean> {
  const doc = await BoardElementModel.findOneAndUpdate(
    {
      _id: elementId,
      boardId,
      type: 'POSTIT',
      $or: [{ lockedBy: null }, { lockedBy: userId }],
    },
    { $set: { lockedBy: userId } },
    { new: true },
  ).lean();
  if (!doc) return false;
  scheduleAutoRelease(boardId, elementId, userId);
  emitToBoard(boardId, 'element:update', { elementId, changes: { lockedBy: userId } });
  return true;
}

/** Libère le verrou s'il est détenu par `userId`. Diffuse la mise à jour si la libération a eu lieu. */
export async function releaseLock(boardId: string, elementId: string, userId: string): Promise<boolean> {
  const result = await BoardElementModel.updateOne(
    { _id: elementId, boardId, lockedBy: userId },
    { $set: { lockedBy: null } },
  );
  clearTimeout(releaseTimers.get(timerKey(elementId)));
  releaseTimers.delete(timerKey(elementId));
  if (result.modifiedCount === 0) return false;
  emitToBoard(boardId, 'element:update', { elementId, changes: { lockedBy: null } });
  return true;
}

/** Libère tous les verrous détenus par un utilisateur qui quitte le board. */
export async function releaseLocksOf(boardId: string, userId: string): Promise<void> {
  const held = await BoardElementModel.find({ boardId, lockedBy: userId }, { _id: 1 }).lean();
  await Promise.all(held.map((doc) => releaseLock(boardId, String(doc._id), userId)));
}
