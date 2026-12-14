import { describe, expect, it } from 'vitest';
import { ExitAuthorizationService, ExitRefusalReason, type ExitRequest } from '../../../src/modules/access';
import {
  InMemoryEventPublisher,
  InMemorySessionRepository,
  InMemoryZoneOccupancy,
} from '../../../src/modules/access/infrastructure/in-memory/in-memory-adapters';
import { NOW } from '../../support/fixtures';

/** Otwiera w repozytorium sesję SB12345 w strefie A. */
async function openSession(sessions: InMemorySessionRepository, enteredAt: Date = new Date(2026, 11, 3, 6, 15)) {
  return sessions.open({ plate: 'SB12345', zoneId: 'A', accessType: 'PERMIT', gateId: 'BRAMA-1', enteredAt });
}

/** Żądanie wyjazdu z wartościami domyślnymi. */
function exitRequest(overrides: Partial<ExitRequest> = {}): ExitRequest {
  return { rawPlate: 'SB12345', gateId: 'BRAMA-WYJAZD', at: NOW, ...overrides };
}

/** Składa serwis wyjazdu z adapterami w pamięci. */
function setup() {
  const sessions = new InMemorySessionRepository();
  const occupancy = new InMemoryZoneOccupancy({ A: 0 });
  const events = new InMemoryEventPublisher();
  const service = new ExitAuthorizationService(sessions, occupancy, events);
  return { service, sessions, occupancy, events };
}

describe('ExitAuthorizationService', () => {
  it('odmawia wyjazdu z powodem INVALID_PLATE i zgłasza ochronie, gdy numer ma błędny format', async () => {
    // Arrange
    const { service } = setup();

    // Act
    const decision = await service.authorizeExit(exitRequest({ rawPlate: 'S1' }));

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe(ExitRefusalReason.INVALID_PLATE);
    expect(decision.needsAttention).toBe(true);
  });

  it('odmawia wyjazdu z powodem NO_OPEN_SESSION i zgłasza ochronie, gdy pojazd nie ma otwartej sesji', async () => {
    // Arrange
    const { service } = setup();

    // Act
    const decision = await service.authorizeExit(exitRequest({ rawPlate: 'SB12345' }));

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe(ExitRefusalReason.NO_OPEN_SESSION);
    expect(decision.needsAttention).toBe(true);
  });

  it('pozwala wyjechać pojazdowi z otwartą sesją i zamyka sesję z czasem wyjazdu', async () => {
    // Arrange
    const { service, sessions } = setup();
    const session = await openSession(sessions);

    // Act
    const decision = await service.authorizeExit(exitRequest({ rawPlate: 'SB12345', at: NOW }));

    // Assert
    expect(decision.allowed).toBe(true);
    expect(decision.needsAttention).toBe(false);
    expect(decision.sessionId).toBe(session.id);
    expect(sessions.sessions[0]?.exitedAt).toEqual(NOW);
    expect(await sessions.findOpenByPlate('SB12345')).toBeNull();
  });

  it('po wyjeździe zwalnia miejsce w strefie i zwraca nową liczbę wolnych miejsc', async () => {
    // Arrange
    const { service, sessions, occupancy } = setup();
    await openSession(sessions);

    // Act
    const decision = await service.authorizeExit(exitRequest());

    // Assert
    expect(await occupancy.getFreeSpots('A')).toBe(1);
    expect(decision.freeSpotsLeft).toBe(1);
  });

  it('po wyjeździe publikuje zdarzenie vehicle.exited z danymi sesji', async () => {
    // Arrange
    const { service, sessions, events } = setup();
    const session = await openSession(sessions);

    // Act
    await service.authorizeExit(exitRequest({ gateId: 'BRAMA-WYJAZD', at: NOW }));

    // Assert
    expect(events.published).toEqual([
      {
        type: 'vehicle.exited',
        sessionId: session.id,
        plate: 'SB12345',
        zoneId: 'A',
        gateId: 'BRAMA-WYJAZD',
        at: NOW.toISOString(),
      },
    ]);
  });

  it('odmawia wyjazdu z czasem wcześniejszym niż wjazd i niczego nie zmienia (sytuacja błędna)', async () => {
    // Arrange
    const { service, sessions, occupancy, events } = setup();
    await openSession(sessions, new Date(2026, 11, 3, 9, 0));
    const exitTime = new Date(2026, 11, 3, 8, 59);

    // Act
    const decision = await service.authorizeExit(exitRequest({ at: exitTime }));

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe(ExitRefusalReason.EXIT_BEFORE_ENTRY);
    expect(decision.needsAttention).toBe(true);
    expect(await sessions.findOpenByPlate('SB12345')).not.toBeNull();
    expect(await occupancy.getFreeSpots('A')).toBe(0);
    expect(events.published).toHaveLength(0);
  });

  it('znajduje sesję, gdy numer z bramy ma spacje i małe litery (przypadek brzegowy)', async () => {
    // Arrange
    const { service, sessions } = setup();
    const session = await openSession(sessions);

    // Act
    const decision = await service.authorizeExit(exitRequest({ rawPlate: ' sb 12345 ' }));

    // Assert
    expect(decision.allowed).toBe(true);
    expect(decision.plate).toBe('SB12345');
    expect(decision.sessionId).toBe(session.id);
  });

  it('drugi wyjazd tego samego pojazdu kończy się odmową, a miejsce jest zwolnione tylko raz (przypadek brzegowy)', async () => {
    // Arrange
    const { service, sessions, occupancy, events } = setup();
    await openSession(sessions);
    await service.authorizeExit(exitRequest());

    // Act
    const second = await service.authorizeExit(exitRequest());

    // Assert
    expect(second.allowed).toBe(false);
    expect(second.reason).toBe(ExitRefusalReason.NO_OPEN_SESSION);
    expect(await occupancy.getFreeSpots('A')).toBe(1);
    expect(events.published).toHaveLength(1);
  });

  it('pozwala wyjechać w tej samej chwili, w której pojazd wjechał (przypadek brzegowy)', async () => {
    // Arrange
    const { service, sessions } = setup();
    await openSession(sessions, NOW);

    // Act
    const decision = await service.authorizeExit(exitRequest({ at: NOW }));

    // Assert
    expect(decision.allowed).toBe(true);
    expect(decision.message).toBe('Wyjazd dozwolony');
  });

  it('przy odmowie podaje komunikat dla urządzenia przy bramie', async () => {
    // Arrange
    const { service } = setup();

    // Act
    const decision = await service.authorizeExit(exitRequest({ rawPlate: 'SB12345' }));

    // Assert
    expect(decision.message).toBe('Brak otwartej sesji postoju');
  });
});
