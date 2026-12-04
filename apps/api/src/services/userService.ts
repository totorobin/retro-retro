import type { Profile } from 'passport-google-oauth20';
import type { User } from '@retro/shared-types';
import { UserModel } from '../models/user.model';
import { toUser } from './mappers';
import { isObjectId } from '../utils/ids';

/** Crée le compte au premier passage (Google OAuth2) ou rafraîchit ses informations. */
export async function findOrCreateFromGoogle(profile: Profile): Promise<User> {
  const googleId = profile.id;
  const fields = {
    email: profile.emails?.[0]?.value ?? '',
    firstName: profile.name?.givenName ?? '',
    lastName: profile.name?.familyName ?? '',
    avatarUrl: profile.photos?.[0]?.value ?? null,
  };
  const doc = await UserModel.findOneAndUpdate(
    { googleId },
    { $set: fields, $setOnInsert: { googleId, createdAt: new Date() } },
    { upsert: true, new: true },
  ).lean();
  return toUser(doc!);
}

export async function findUserById(id: string): Promise<User | null> {
  if (!isObjectId(id)) return null;
  const doc = await UserModel.findById(id).lean();
  return doc ? toUser(doc) : null;
}
