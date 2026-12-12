import { describe, expect, it, vi } from 'vitest';
import { EntryChainFactory, RefusalReason } from '../../../../src/modules/access';
import {
  InMemoryGuestPassRepository,
  InMemoryPermitRepository,
  InMemorySessionRepository,
  InMemoryZoneOccupancy,
} from '../../../../src/modules/access/infrastructure/in-memory/in-memory-adapters';
import { entryContext, NOW, TODAY } from '../../../support/fixtures';

/** Zestaw pustych zależności; poszczególne testy nadpisują to, czego potrzebują. */
function deps() {
  return {
    permits: new InMemoryPermitRepository(),
    guestPasses: new InMemoryGuestPassRepository(),
    sessions: new InMemorySessionRepository(),
    occupancy: new InMemoryZoneOccupancy({ A: 5, B: 5 }),
  };
}

describe('EntryChainFactory - kolejność ogniw', () => {
  it('najpierw sprawdza format numeru i przy błędnym numerze nie odpytuje repozytoriów', async () => {
    // Arrange
    const d = deps();
    const sessionsSpy = vi.spyOn(d.sessions, 'findOpenByPlate');
    const permitsSpy = vi.spyOn(d.permits, 'findByPlate');
    const chain = EntryChainFactory.build(d);

    // Act
    const decision = await chain.handle(entryContext({ rawPlate: 'S1' }));

    // Assert
    expect(decision.reason).toBe(RefusalReason.INVALID_PLATE);
    expect(sessionsSpy).not.toHaveBeenCalled();
    expect(permitsSpy).not.toHaveBeenCalled();
  });

  it('sprawdza otwartą sesję przed uprawnieniem: zwraca ALREADY_INSIDE, a nie NO_PERMISSION', async () => {
    // Arrange
    const d = deps();
    await d.sessions.open({ plate: 'SB12345', zoneId: 'A', accessType: 'PERMIT', gateId: 'BRAMA-1', enteredAt: NOW });
    const chain = EntryChainFactory.build(d);

    // Act
    const decision = await chain.handle(entryContext({ rawPlate: 'SB12345' }));

    // Assert
    expect(decision.reason).toBe(RefusalReason.ALREADY_INSIDE);
  });

  it('daje pierwszeństwo uprawnieniu przed przepustką gościa', async () => {
    // Arrange
    const d = deps();
    d.permits = new InMemoryPermitRepository([
      { id: 'P-1', plate: 'SB12345', zoneId: 'A', status: 'ACTIVE', validUntil: '2027-06-30' },
    ]);
    d.guestPasses = new InMemoryGuestPassRepository([
      { id: 'G-1', plate: 'SB12345', zoneId: 'B', status: 'ISSUED', visitDate: TODAY },
    ]);
    const chain = EntryChainFactory.build(d);

    // Act
    const decision = await chain.handle(entryContext({ rawPlate: 'SB12345' }));

    // Assert
    expect(decision.allowed).toBe(true);
    expect(decision.access).toEqual({ type: 'PERMIT', zoneId: 'A' });
  });

  it('sprawdza miejsca w strefie z uprawnienia i przy braku miejsc nie zgłasza ochronie', async () => {
    // Arrange
    const d = deps();
    d.permits = new InMemoryPermitRepository([
      { id: 'P-3', plate: 'KR5555', zoneId: 'B', status: 'ACTIVE', validUntil: '2027-01-31' },
    ]);
    d.occupancy = new InMemoryZoneOccupancy({ A: 5, B: 0 });
    const chain = EntryChainFactory.build(d);

    // Act
    const decision = await chain.handle(entryContext({ rawPlate: 'KR5555' }));

    // Assert
    expect(decision.reason).toBe(RefusalReason.NO_FREE_SPOTS);
    expect(decision.needsAttention).toBe(false);
  });
});
