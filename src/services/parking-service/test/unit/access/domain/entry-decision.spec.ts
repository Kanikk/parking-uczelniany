import { describe, expect, it } from 'vitest';
import { EntryDecision, RefusalReason } from '../../../../src/modules/access';

describe('EntryDecision', () => {
  it('zgoda na wjazd ma komunikat "Wjazd dozwolony" i nie wymaga uwagi ochrony', () => {
    // Arrange
    const access = { type: 'PERMIT' as const, zoneId: 'A' };

    // Act
    const decision = EntryDecision.grant('SB12345', access);

    // Assert
    expect(decision.allowed).toBe(true);
    expect(decision.access).toEqual(access);
    expect(decision.reason).toBeUndefined();
    expect(decision.message).toBe('Wjazd dozwolony');
    expect(decision.needsAttention).toBe(false);
  });

  it.each([
    [RefusalReason.INVALID_PLATE, 'Nierozpoznany numer rejestracyjny'],
    [RefusalReason.NO_PERMISSION, 'Brak uprawnienia do wjazdu'],
    [RefusalReason.ALREADY_INSIDE, 'Pojazd jest już na parkingu'],
  ])('odmowa z powodu %s trafia do ochrony z komunikatem "%s"', (reason, message) => {
    // Arrange - dane z tabeli it.each

    // Act
    const decision = EntryDecision.refuse('SB12345', reason);

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.message).toBe(message);
    expect(decision.needsAttention).toBe(true);
  });

  it('odmowa z powodu braku miejsc nie trafia do ochrony', () => {
    // Arrange
    const reason = RefusalReason.NO_FREE_SPOTS;

    // Act
    const decision = EntryDecision.refuse('SB12345', reason);

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.message).toBe('Brak wolnych miejsc');
    expect(decision.needsAttention).toBe(false);
  });

  it('withSession zwraca nową decyzję z sesją i nie zmienia oryginału', () => {
    // Arrange
    const original = EntryDecision.grant('SB12345', { type: 'PERMIT', zoneId: 'A' });

    // Act
    const withSession = original.withSession('S-1', 4);

    // Assert
    expect(withSession).not.toBe(original);
    expect(withSession.sessionId).toBe('S-1');
    expect(withSession.freeSpotsLeft).toBe(4);
    expect(withSession.allowed).toBe(true);
    expect(original.sessionId).toBeUndefined();
    expect(original.freeSpotsLeft).toBeUndefined();
  });
});
