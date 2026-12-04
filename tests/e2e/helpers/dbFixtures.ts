import mongoose, { Types } from 'mongoose';
import { MONGODB_URI } from './config';

/**
 * Fixtures de base : création directe des documents (collections du schéma de l'API).
 * Tout document créé est tracé et supprimé par `cleanupTracked()` après chaque scénario.
 */
type Tracked = { users: Types.ObjectId[]; squads: Types.ObjectId[]; boards: Types.ObjectId[] };
const tracked: Tracked = { users: [], squads: [], boards: [] };

export async function connectDb(): Promise<void> {
  if (mongoose.connection.readyState === 0) await mongoose.connect(MONGODB_URI);
}

export async function closeDb(): Promise<void> {
  await mongoose.disconnect();
}

const db = () => {
  if (!mongoose.connection.db) throw new Error('MongoDB non connectée');
  return mongoose.connection.db;
};

export interface UserInput {
  firstName: string;
  lastName: string;
  email?: string;
  googleId?: string;
  avatarUrl?: string | null;
}

export async function createUser(input: UserInput): Promise<{ id: string; firstName: string; lastName: string }> {
  const _id = new Types.ObjectId();
  const googleId = input.googleId ?? `google-${_id.toHexString()}`;
  await db()
    .collection('users')
    .insertOne({
      _id,
      googleId,
      email: input.email ?? `${input.firstName.toLowerCase()}.${_id.toHexString().slice(-6)}@example.com`,
      firstName: input.firstName,
      lastName: input.lastName,
      avatarUrl: input.avatarUrl ?? null,
      createdAt: new Date(),
    });
  tracked.users.push(_id);
  return { id: _id.toHexString(), firstName: input.firstName, lastName: input.lastName };
}

export async function createSquad(input: {
  name: string;
  adminId: string;
  memberIds?: string[];
}): Promise<string> {
  const _id = new Types.ObjectId();
  const admin = new Types.ObjectId(input.adminId);
  const members = [
    { userId: admin, role: 'admin', joinedAt: new Date() },
    ...(input.memberIds ?? []).map((id) => ({ userId: new Types.ObjectId(id), role: 'member', joinedAt: new Date() })),
  ];
  await db().collection('squads').insertOne({ _id, name: input.name, adminId: admin, members });
  tracked.squads.push(_id);
  return _id.toHexString();
}

export async function createBoard(input: {
  title: string;
  squadId: string;
  ownerId: string;
  mode?: 'creation' | 'presentation';
}): Promise<string> {
  const _id = new Types.ObjectId();
  const now = new Date();
  await db()
    .collection('boards')
    .insertOne({
      _id,
      title: input.title,
      squadId: new Types.ObjectId(input.squadId),
      ownerId: new Types.ObjectId(input.ownerId),
      mode: input.mode ?? 'creation',
      thumbnailUrl: null,
      createdAt: now,
      updatedAt: now,
    });
  tracked.boards.push(_id);
  return _id.toHexString();
}

/** Insère un rectangle (SHAPE) directement en base, avec les mêmes champs que l'API. */
export async function createRectangle(input: {
  boardId: string;
  ownerId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fillColor?: string;
  fillOpacity?: number;
}): Promise<string> {
  const now = new Date();
  const { insertedId } = await db()
    .collection('boardelements')
    .insertOne({
      boardId: new Types.ObjectId(input.boardId),
      type: 'SHAPE',
      shapeType: 'rectangle',
      ownerId: new Types.ObjectId(input.ownerId),
      x: input.x,
      y: input.y,
      width: input.width,
      height: input.height,
      radiusX: 0,
      radiusY: 0,
      points: [],
      fillColor: input.fillColor ?? '#4169e1',
      fillOpacity: input.fillOpacity ?? 0.3,
      strokeColor: null,
      strokeWidth: 2,
      postitDefaultColor: '',
      createdAt: now,
      updatedAt: now,
    });
  return insertedId.toHexString();
}

export async function findElementById(id: string) {
  return db().collection('boardelements').findOne({ _id: new Types.ObjectId(id) });
}

export async function findUserByGoogleId(googleId: string) {
  return db().collection('users').findOne({ googleId });
}

export async function findUserById(id: string) {
  return db().collection('users').findOne({ _id: new Types.ObjectId(id) });
}

/** Squad la plus récente portant ce nom (les résidus d'exécutions précédentes sont ignorés). */
export async function findSquadByName(name: string) {
  const [latest] = await db().collection('squads').find({ name }).sort({ _id: -1 }).limit(1).toArray();
  return latest ?? null;
}

export async function findSquadById(id: string) {
  return db().collection('squads').findOne({ _id: new Types.ObjectId(id) });
}

export async function findBoardById(id: string) {
  return db().collection('boards').findOne({ _id: new Types.ObjectId(id) });
}

export async function findBoardByTitle(title: string) {
  return db().collection('boards').findOne({ title });
}

export async function findBoardElements(boardId: string) {
  return db().collection('boardelements').find({ boardId: new Types.ObjectId(boardId) }).toArray();
}

export async function cleanupTracked(): Promise<void> {
  const boardIds = tracked.boards.splice(0);
  const squadIds = tracked.squads.splice(0);
  const userIds = tracked.users.splice(0);
  if (boardIds.length) {
    await db().collection('boardelements').deleteMany({ boardId: { $in: boardIds } });
    await db().collection('boards').deleteMany({ _id: { $in: boardIds } });
  }
  if (squadIds.length) await db().collection('squads').deleteMany({ _id: { $in: squadIds } });
  if (userIds.length) await db().collection('users').deleteMany({ _id: { $in: userIds } });
}

/** Trace un utilisateur créé par l'API (flux de connexion simulé) pour le nettoyer ensuite. */
export async function trackUserByGoogleId(googleId: string): Promise<void> {
  const user = await findUserByGoogleId(googleId);
  if (user) tracked.users.push(user._id as Types.ObjectId);
}

export function trackSquad(id: string): void {
  tracked.squads.push(new Types.ObjectId(id));
}

export function trackBoard(id: string): void {
  tracked.boards.push(new Types.ObjectId(id));
}

export async function addMemberToSquad(squadId: string, userId: string): Promise<void> {
  await db()
    .collection('squads')
    .updateOne(
      { _id: new Types.ObjectId(squadId) },
      { $push: { members: { userId: new Types.ObjectId(userId), role: 'member', joinedAt: new Date() } } } as never,
    );
}

/** Insère un post-it directement en base (créateur, position, visibilité du texte). */
export async function createPostit(input: {
  boardId: string;
  ownerId: string;
  x: number;
  y: number;
  text?: string;
  isTextVisible?: boolean;
}): Promise<string> {
  const now = new Date();
  const { insertedId } = await db()
    .collection('boardelements')
    .insertOne({
      boardId: new Types.ObjectId(input.boardId),
      type: 'POSTIT',
      ownerId: new Types.ObjectId(input.ownerId),
      x: input.x,
      y: input.y,
      text: input.text ?? '',
      isTextVisible: input.isTextVisible ?? false,
      color: '#fff59d',
      width: 200,
      height: 200,
      lockedBy: null,
      reactions: [],
      createdAt: now,
      updatedAt: now,
    });
  return insertedId.toHexString();
}

/** Insère un bloc de texte (TEXT) directement en base. */
export async function createText(input: {
  boardId: string;
  ownerId: string;
  x: number;
  y: number;
  content: string;
}): Promise<string> {
  const now = new Date();
  const { insertedId } = await db()
    .collection('boardelements')
    .insertOne({
      boardId: new Types.ObjectId(input.boardId),
      type: 'TEXT',
      ownerId: new Types.ObjectId(input.ownerId),
      x: input.x,
      y: input.y,
      content: input.content,
      fontSize: 18,
      fontColor: '#1f2937',
      width: 240,
      createdAt: now,
      updatedAt: now,
    });
  return insertedId.toHexString();
}
