import { describe, expect, it, vi } from 'vitest';
import {
  EntryAuthorizationService,
  EntryDecision,
  RefusalReason,
  type EntryContext,
  type EntryHandler,
} from '../../../src/modules/access';
import {
  InMemoryEventPublisher,
  InMemorySessionRepository,
  InMemoryZoneOccupancy,
} from '../../../src/modules/access/infrastructure/in-memory/in-memory-adapters';
import { entryRequest, NOW } from '../../support/fixtures';

/** Atrapa łańcucha: zawsze zwraca przygotowaną decyzję, bez sprawdzania czegokolwiek. */
class StubChain implements EntryHandler {
  constructor(private readonly decision: EntryDecision) {}

  setNext(handler: EntryHandler): EntryHandler {
    return handler;
  }

  async handle(_context: EntryContext): Promise<EntryDecision> {
    return this.decision;
  }
}

const GRANTED = EntryDecision.grant('SB12345', { type: 'PERMIT', zoneId: 'A' });

/** Składa serwis z atrapą łańcucha i adapterami w pamięci. */
function setup(decision: EntryDecision, freeSpots: Record<string, number> = { A: 3 }) {
  const sessions = new InMemorySessionRepository();
  const occupancy = new InMemoryZoneOccupancy(freeSpots);
  const events = new InMemoryEventPublisher();
  const service = new EntryAuthorizationService(new StubChain(decision), sessions, occupancy, events);
  return { service, sessions, occupancy, events };
}

describe('EntryAuthorizationService', () => {
  it('przy odmowie łańcucha zwraca tę samą decyzję i niczego nie zapisuje', async () => {
    // Arrange
    const refused = EntryDecision.refuse('SB12345', RefusalReason.NO_PERMISSION);
    const { service, sessions, occupancy, events } = setup(refused);
    const tryOccupy = vi.spyOn(occupancy, 'tryOccupy');

    // Act
    const decision = await service.authorizeEntry(entryRequest());

    // Assert
    expect(decision).toBe(refused);
    expect(tryOccupy).not.toHaveBeenCalled();
    expect(sessions.sessions).toHaveLength(0);
    expect(events.published).toHaveLength(0);
  });

  it('przy zgodzie zapisuje sesję z danymi wjazdu i zwraca liczbę pozostałych miejsc', async () => {
    // Arrange
    const { service, sessions } = setup(GRANTED, { A: 3 });

    // Act
    const decision = await service.authorizeEntry(entryRequest({ gateId: 'BRAMA-2' }));

    // Assert
    expect(decision.allowed).toBe(true);
    expect(sessions.sessions).toHaveLength(1);
    expect(sessions.sessions[0]).toMatchObject({
      plate: 'SB12345',
      zoneId: 'A',
      accessType: 'PERMIT',
      gateId: 'BRAMA-2',
      enteredAt: NOW,
    });
    expect(decision.sessionId).toBe(sessions.sessions[0]?.id);
    expect(decision.freeSpotsLeft).toBe(2);
  });

  it('przy zgodzie publikuje dokładnie jedno zdarzenie vehicle.entered zgodne z sesją', async () => {
    // Arrange
    const { service, sessions, events } = setup(GRANTED);

    // Act
    await service.authorizeEntry(entryRequest());

    // Assert
    expect(events.published).toEqual([
      {
        type: 'vehicle.entered',
        sessionId: sessions.sessions[0]?.id,
        plate: 'SB12345',
        zoneId: 'A',
        accessType: 'PERMIT',
        gateId: 'BRAMA-1',
        at: NOW.toISOString(),
      },
    ]);
  });

  it('wpuszcza na ostatnie wolne miejsce i zwraca 0 wolnych miejsc (przypadek brzegowy)', async () => {
    // Arrange
    const { service } = setup(GRANTED, { A: 1 });

    // Act
    const decision = await service.authorizeEntry(entryRequest());

    // Assert
    expect(decision.allowed).toBe(true);
    expect(decision.freeSpotsLeft).toBe(0);
  });

  it('odmawia z powodem NO_FREE_SPOTS, gdy ostatnie miejsce zajęto po sprawdzeniu w łańcuchu', async () => {
    // Arrange
    const { service, sessions, occupancy, events } = setup(GRANTED, { A: 1 });
    vi.spyOn(occupancy, 'tryOccupy').mockResolvedValue(false);

    // Act
    const decision = await service.authorizeEntry(entryRequest());

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe(RefusalReason.NO_FREE_SPOTS);
    expect(sessions.sessions).toHaveLength(0);
    expect(events.published).toHaveLength(0);
  });

  it('przekazuje dalej błąd zapisu sesji i nie publikuje zdarzenia (sytuacja błędna)', async () => {
    // Arrange
    const { service, sessions, events } = setup(GRANTED);
    vi.spyOn(sessions, 'open').mockRejectedValue(new Error('Baza danych niedostępna'));

    // Act
    const result = service.authorizeEntry(entryRequest());

    // Assert
    await expect(result).rejects.toThrow('Baza danych niedostępna');
    expect(events.published).toHaveLength(0);
  });

  it.todo('po błędzie zapisu sesji zwalnia zajęte miejsce (planowane rozszerzenie)');
});
