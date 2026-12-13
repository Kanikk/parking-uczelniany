import { describe, expect, it, vi } from 'vitest';
import { FreeSpotsHandler, RefusalReason } from '../../../../src/modules/access';
import { InMemoryZoneOccupancy } from '../../../../src/modules/access/infrastructure/in-memory/in-memory-adapters';
import { entryContext } from '../../../support/fixtures';

describe('FreeSpotsHandler', () => {
  it('przepuszcza pojazd, gdy w strefie zostało ostatnie wolne miejsce (przypadek brzegowy)', async () => {
    // Arrange
    const handler = new FreeSpotsHandler(new InMemoryZoneOccupancy({ A: 1 }));
    const context = entryContext();
    context.access = { type: 'PERMIT', zoneId: 'A' };

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(true);
  });

  it('odmawia z powodem NO_FREE_SPOTS, gdy w strefie nie ma miejsc', async () => {
    // Arrange
    const handler = new FreeSpotsHandler(new InMemoryZoneOccupancy({ A: 0 }));
    const context = entryContext();
    context.access = { type: 'PERMIT', zoneId: 'A' };

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe(RefusalReason.NO_FREE_SPOTS);
    expect(decision.needsAttention).toBe(false);
  });

  it('odmawia z powodem NO_FREE_SPOTS, gdy strefy nie ma w liczniku miejsc', async () => {
    // Arrange
    const handler = new FreeSpotsHandler(new InMemoryZoneOccupancy({ A: 5 }));
    const context = entryContext();
    context.access = { type: 'PERMIT', zoneId: 'X' };

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe(RefusalReason.NO_FREE_SPOTS);
  });

  it('bez przyznanego dostępu nie sprawdza miejsc, tylko przekazuje dalej (przypadek brzegowy)', async () => {
    // Arrange
    const occupancy = new InMemoryZoneOccupancy({});
    const getFreeSpots = vi.spyOn(occupancy, 'getFreeSpots');
    const handler = new FreeSpotsHandler(occupancy);
    const context = entryContext();

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(getFreeSpots).not.toHaveBeenCalled();
    expect(decision.reason).toBe(RefusalReason.NO_PERMISSION);
  });
});
