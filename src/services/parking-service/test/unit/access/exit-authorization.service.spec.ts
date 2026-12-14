import { describe, expect, it } from 'vitest';
import { ExitAuthorizationService, ExitRefusalReason, type ExitRequest } from '../../../src/modules/access';
import {
  InMemoryEventPublisher,
  InMemorySessionRepository,
  InMemoryZoneOccupancy,
} from '../../../src/modules/access/infrastructure/in-memory/in-memory-adapters';
import { NOW } from '../../support/fixtures';

/** Żądanie wyjazdu z wartościami domyślnymi. */
function exitRequest(overrides: Partial<ExitRequest> = {}): ExitRequest {
  return { rawPlate: 'SB12345', gateId: 'BRAMA-WYJAZD', at: NOW, ...overrides };
}

/** Składa serwis wyjazdu z adapterami w pamięci. */
function setup() {
  const sessions = new InMemorySessionRepository();
  const occupancy = new InMemoryZoneOccupancy({ A: 0 });
  const events = new InMemoryEventPublisher();
  const service = new ExitAuthorizationService(sessions);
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
});
