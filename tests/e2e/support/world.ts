import { setWorldConstructor, World, type IWorldOptions } from '@cucumber/cucumber';
import type { BrowserContext, Page } from 'playwright';
import { applyMockSession } from '../helpers/sessionMock';
import { BASE_URL } from '../helpers/config';
import { getBrowser } from './browser';

export interface ActorUser {
  id: string;
  firstName: string;
  lastName: string;
}

/** État partagé d'un scénario : utilisateurs, squads, boards nommés et un contexte navigateur par acteur. */
export class RetroWorld extends World {
  users = new Map<string, ActorUser>();
  squads = new Map<string, string>();
  boards = new Map<string, string>();
  contexts = new Map<string, BrowserContext>();
  pages = new Map<string, Page>();
  currentActor = '';
  /** Instantané du viewport du board (zoom et position) pris avant une action. */
  viewportSnapshot: { scale: number; x: number; y: number } | null = null;
  /** Profil Google simulé pour le scénario d'authentification. */
  pendingGoogleProfile: { googleId: string; email: string; firstName: string; lastName: string } | null = null;

  constructor(options: IWorldOptions) {
    super(options);
  }

  /** Ouvre (ou réutilise) le contexte et la page d'un acteur, avec sa session simulée. */
  async openActor(name: string, user?: ActorUser): Promise<Page> {
    const existing = this.pages.get(name);
    if (existing) {
      this.currentActor = name;
      return existing;
    }
    const actor = user ?? this.users.get(name);
    if (!actor) throw new Error(`Acteur inconnu : ${name}`);
    const context = await getBrowser().newContext({ baseURL: BASE_URL });
    await applyMockSession(context, actor.id);
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE_URL });
    const page = await context.newPage();
    this.contexts.set(name, context);
    this.pages.set(name, page);
    this.currentActor = name;
    return page;
  }

  /** Ouvre une page sans session (visiteur non connecté). */
  async openAnonymous(name = 'Visiteur'): Promise<Page> {
    const existing = this.pages.get(name);
    if (existing) {
      this.currentActor = name;
      return existing;
    }
    const context = await getBrowser().newContext({ baseURL: BASE_URL });
    const page = await context.newPage();
    this.contexts.set(name, context);
    this.pages.set(name, page);
    this.currentActor = name;
    return page;
  }

  /** Page de l'acteur courant (Alice par défaut). */
  get page(): Page {
    const page = this.pages.get(this.currentActor);
    if (!page) throw new Error(`Aucune page ouverte pour ${this.currentActor || '(aucun acteur)'}`);
    return page;
  }

  actor(name: string): ActorUser {
    const user = this.users.get(name);
    if (!user) throw new Error(`Utilisateur de test inconnu : ${name}`);
    return user;
  }

  async closeAll(): Promise<void> {
    for (const context of this.contexts.values()) await context.close();
    this.contexts.clear();
    this.pages.clear();
  }
}

setWorldConstructor(RetroWorld);
