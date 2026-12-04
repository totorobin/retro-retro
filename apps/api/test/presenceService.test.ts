import { describe, expect, it } from 'vitest';
import { createPresenceRegistry } from '../src/services/presenceService';

const alice = { id: 'alice', firstName: 'Alice', lastName: 'A', avatarUrl: null };
const bob = { id: 'bob', firstName: 'Bob', lastName: 'B', avatarUrl: null };

describe('présence des participants', () => {
  it('liste les participants connectés au board', () => {
    const registry = createPresenceRegistry();
    registry.joinBoard('s1', 'b1', 'squad1', alice);
    const participants = registry.joinBoard('s2', 'b1', 'squad1', bob);
    expect(participants.map((p) => p.id)).toEqual(['alice', 'bob']);
  });

  it('signale qu\'un utilisateur reste connecté tant qu\'il a un autre onglet ouvert', () => {
    const registry = createPresenceRegistry();
    registry.joinBoard('s1', 'b1', 'squad1', alice);
    registry.joinBoard('s2', 'b1', 'squad1', alice);
    expect(registry.leaveBoard('s1')?.userStillConnected).toBe(true);
    expect(registry.leaveBoard('s2')?.userStillConnected).toBe(false);
  });

  it('compte les spectateurs distincts par board de la squad', () => {
    const registry = createPresenceRegistry();
    registry.joinBoard('s1', 'b1', 'squad1', alice);
    registry.joinBoard('s2', 'b1', 'squad1', alice);
    registry.joinBoard('s3', 'b1', 'squad1', bob);
    registry.joinSquad('s1', 'squad1', 'alice');
    const presence = registry.squadPresence('squad1');
    expect(presence.boardViewers).toEqual({ b1: 2 });
    expect(presence.onlineUserIds).toEqual(['alice']);
  });

  it('retire le socket de la squad à la déconnexion', () => {
    const registry = createPresenceRegistry();
    registry.joinSquad('s1', 'squad1', 'alice');
    expect(registry.leaveSquad('s1')).toBe('squad1');
    expect(registry.squadPresence('squad1').onlineUserIds).toEqual([]);
  });
});
