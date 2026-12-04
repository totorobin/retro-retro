/** Rôle d'un membre au sein d'une squad (ADR-0005 : modèles partagés). */
export type SquadRole = 'admin' | 'member';

/** Les deux états d'un board (docs/project/board.md). */
export type BoardMode = 'creation' | 'presentation';

export type ElementType = 'SHAPE' | 'POSTIT' | 'IMAGE' | 'TEXT' | 'STAMP';
export type ShapeType = 'rectangle' | 'circle' | 'polygon';
export type StampType = 'avatar' | 'emoji' | 'symbol';

/** Informations publiques d'un utilisateur (jamais de googleId ni d'email côté présence). */
export interface PublicUser {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
}

export interface User extends PublicUser {
  email: string;
}

export interface SquadMember {
  userId: string;
  role: SquadRole;
  joinedAt: string;
  /** Profil public du membre (renseigné lorsque la squad est lue en détail). */
  profile: PublicUser | null;
}

export interface Squad {
  id: string;
  name: string;
  adminId: string;
  members: SquadMember[];
}

export interface Board {
  id: string;
  title: string;
  squadId: string;
  ownerId: string;
  mode: BoardMode;
  thumbnailUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

interface BaseElement {
  id: string;
  boardId: string;
  type: ElementType;
  /** Auteur de l'élément (créateur du post-it, de la pastille, etc.). */
  ownerId: string;
  x: number;
  y: number;
  createdAt: string;
  updatedAt: string;
}

export interface ShapeElement extends BaseElement {
  type: 'SHAPE';
  shapeType: ShapeType;
  width: number;
  height: number;
  radiusX: number;
  radiusY: number;
  /** Sommets `[x1, y1, x2, y2, ...]` (polygones uniquement). */
  points: number[];
  fillColor: string;
  fillOpacity: number;
  /** `null` = pas de bordure. */
  strokeColor: string | null;
  strokeWidth: number;
  postitDefaultColor: string;
}

export interface Reaction {
  emoji: string;
  userIds: string[];
}

export interface PostitElement extends BaseElement {
  type: 'POSTIT';
  text: string;
  isTextVisible: boolean;
  color: string;
  width: number;
  height: number;
  lockedBy: string | null;
  reactions: Reaction[];
}

export interface ImageElement extends BaseElement {
  type: 'IMAGE';
  imageUrl: string;
  width: number;
  height: number;
}

export interface TextElement extends BaseElement {
  type: 'TEXT';
  content: string;
  fontSize: number;
  fontColor: string;
  width: number;
}

export interface StampElement extends BaseElement {
  type: 'STAMP';
  stampType: StampType;
  /** URL d'avatar, code emoji ou caractère symbole. */
  value: string;
  size: number;
}

export type BoardElement = ShapeElement | PostitElement | ImageElement | TextElement | StampElement;

/** État du timer partagé sur un board. `startedAt` = instant (epoch ms) du dernier start/resume ; `remaining` = ms restantes à cet instant. */
export interface TimerState {
  status: 'running' | 'paused';
  duration: number;
  remaining: number;
  startedAt: number;
}

export interface LaserStroke {
  userId: string;
  points: number[];
}

export interface Cursor {
  userId: string;
  userName: string;
  x: number;
  y: number;
}

type ElementFields = Omit<ShapeElement, 'type'> &
  Omit<PostitElement, 'type'> &
  Omit<ImageElement, 'type'> &
  Omit<TextElement, 'type'> &
  Omit<StampElement, 'type'>;

/** Modification partielle d'un élément (tous types confondus). */
export type ElementPatch = Partial<ElementFields>;
