import { Types } from 'mongoose';
import type { Squad } from '@retro/shared-types';
import { SquadModel } from '../models/squad.model';
import { UserModel } from '../models/user.model';
import { forbidden, notFound } from '../utils/httpError';
import { toPublicUser, toSquad, toUser } from './mappers';

/** Ajoute le profil public de chaque membre (nom, prénom, photo) pour l'affichage. */
async function withProfiles(squad: Squad): Promise<Squad> {
  const users = await UserModel.find({ _id: { $in: squad.members.map((m) => m.userId) } }).lean();
  const profiles = new Map(users.map((u) => [String(u._id), toPublicUser(toUser(u as never))]));
  return {
    ...squad,
    members: squad.members.map((m) => ({ ...m, profile: profiles.get(m.userId) ?? null })),
  };
}

export async function createSquad(name: string, adminId: string): Promise<Squad> {
  const admin = new Types.ObjectId(adminId);
  const doc = await SquadModel.create({ name, adminId: admin, members: [{ userId: admin, role: 'admin' }] });
  return getSquad(doc._id);
}

export async function getSquad(squadId: Types.ObjectId): Promise<Squad> {
  const doc = await SquadModel.findById(squadId).lean();
  if (!doc) throw notFound('Squad');
  return withProfiles(toSquad(doc));
}

export async function listUserSquads(userId: string): Promise<Squad[]> {
  const docs = await SquadModel.find({ 'members.userId': new Types.ObjectId(userId) }).sort({ _id: 1 }).lean();
  return docs.map(toSquad);
}

export async function joinSquad(squadId: Types.ObjectId, userId: string): Promise<Squad> {
  const user = new Types.ObjectId(userId);
  const doc = await SquadModel.findOneAndUpdate(
    { _id: squadId, 'members.userId': { $ne: user } },
    { $push: { members: { userId: user, role: 'member', joinedAt: new Date() } } },
    { new: true },
  ).lean();
  if (doc) return withProfiles(toSquad(doc));
  return getSquad(squadId);
}

/** Vérifie qu'un utilisateur est membre de la squad ; lève 403 sinon. */
export async function assertMember(squadId: Types.ObjectId, userId: string): Promise<Squad> {
  const squad = await getSquad(squadId);
  if (!squad.members.some((m) => m.userId === userId)) throw forbidden('Vous n\'êtes pas membre de cette squad');
  return squad;
}

/** Retire un membre. L'administrateur ne peut pas quitter sa squad (transfert ou suppression requis). */
export async function leaveSquad(squadId: Types.ObjectId, userId: string): Promise<void> {
  const squad = await assertMember(squadId, userId);
  if (squad.adminId === userId) {
    throw forbidden('L\'administrateur doit transférer l\'administration ou supprimer la squad avant de la quitter');
  }
  await SquadModel.updateOne({ _id: squadId }, { $pull: { members: { userId: new Types.ObjectId(userId) } } });
}
