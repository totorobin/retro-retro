import type { BrowserContext } from 'playwright';

/** Cookie lu par l'API hors production pour restaurer la session d'un utilisateur (ADR-0020). */
export const MOCK_COOKIE = 'mock_user_id';

export function mockSessionCookie(userId: string) {
  return { name: MOCK_COOKIE, value: userId, domain: 'localhost', path: '/', sameSite: 'Lax' as const };
}

/** Injecte la session simulée dans un contexte navigateur (webapp et API partagent le même domaine). */
export async function applyMockSession(context: BrowserContext, userId: string): Promise<void> {
  await context.addCookies([mockSessionCookie(userId)]);
}
