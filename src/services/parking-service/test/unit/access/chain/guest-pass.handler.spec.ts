import { describe, expect, it } from 'vitest';
import { GuestPassHandler, RefusalReason, type GuestPass, type GuestPassStatus } from '../../../../src/modules/access';
import { InMemoryGuestPassRepository } from '../../../../src/modules/access/infrastructure/in-memory/in-memory-adapters';
import { entryContext, TODAY } from '../../../support/fixtures';

/** Przepustka gościa SK7GOSC na dziś w strefie A; pola można nadpisać. */
function guestPass(overrides: Partial<GuestPass> = {}): GuestPass {
  return { id: 'G-1', plate: 'SK7GOSC', zoneId: 'A', status: 'ISSUED', visitDate: TODAY, ...overrides };
}

describe('GuestPassHandler', () => {
  it('przyznaje dostęp gościowi w dniu wizyty', async () => {
    // Arrange
    const handler = new GuestPassHandler(new InMemoryGuestPassRepository([guestPass()]));
    const context = entryContext({ rawPlate: 'SK7GOSC' });

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(true);
    expect(decision.access).toEqual({ type: 'GUEST_PASS', zoneId: 'A' });
  });

  it.each([
    ['2026-12-04', 'wizyta jutro'],
    ['2026-12-02', 'wizyta była wczoraj'],
  ])('odmawia, gdy data wizyty to %s (%s, przypadek brzegowy)', async (visitDate) => {
    // Arrange
    const handler = new GuestPassHandler(new InMemoryGuestPassRepository([guestPass({ visitDate })]));
    const context = entryContext({ rawPlate: 'SK7GOSC' });

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe(RefusalReason.NO_PERMISSION);
  });

  it.each<GuestPassStatus>(['CANCELLED', 'USED'])(
    'odmawia, gdy przepustka ma status %s, mimo że wizyta jest dziś',
    async (status) => {
      // Arrange
      const handler = new GuestPassHandler(new InMemoryGuestPassRepository([guestPass({ status })]));
      const context = entryContext({ rawPlate: 'SK7GOSC' });

      // Act
      const decision = await handler.handle(context);

      // Assert
      expect(decision.allowed).toBe(false);
      expect(decision.reason).toBe(RefusalReason.NO_PERMISSION);
    },
  );

  it('nie nadpisuje dostępu przyznanego wcześniej przez uprawnienie (przypadek brzegowy)', async () => {
    // Arrange
    const handler = new GuestPassHandler(new InMemoryGuestPassRepository([guestPass({ zoneId: 'B' })]));
    const context = entryContext({ rawPlate: 'SK7GOSC' });
    context.access = { type: 'PERMIT', zoneId: 'A' };

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.access).toEqual({ type: 'PERMIT', zoneId: 'A' });
  });
});
