import { describe, expect, it } from 'vitest';
import { PermitHandler, RefusalReason, type Permit } from '../../../../src/modules/access';
import { InMemoryPermitRepository } from '../../../../src/modules/access/infrastructure/in-memory/in-memory-adapters';
import { entryContext, TODAY } from '../../../support/fixtures';

/** Uprawnienie dla SB12345 w strefie A; pola można nadpisać. */
function permit(overrides: Partial<Permit> = {}): Permit {
  return { id: 'P-1', plate: 'SB12345', zoneId: 'A', status: 'ACTIVE', validUntil: '2027-06-30', ...overrides };
}

describe('PermitHandler', () => {
  it('przyznaje dostęp w strefie z aktywnego uprawnienia', async () => {
    // Arrange
    const handler = new PermitHandler(new InMemoryPermitRepository([permit()]));
    const context = entryContext({ rawPlate: 'SB12345' });

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(true);
    expect(decision.access).toEqual({ type: 'PERMIT', zoneId: 'A' });
  });

  it('przyznaje dostęp, gdy uprawnienie jest ważne do dziś włącznie (przypadek brzegowy)', async () => {
    // Arrange
    const handler = new PermitHandler(new InMemoryPermitRepository([permit({ validUntil: TODAY })]));
    const context = entryContext({ rawPlate: 'SB12345' });

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(true);
  });

  it('odmawia, gdy uprawnienie wygasło wczoraj (przypadek brzegowy)', async () => {
    // Arrange
    const handler = new PermitHandler(new InMemoryPermitRepository([permit({ validUntil: '2026-12-02' })]));
    const context = entryContext({ rawPlate: 'SB12345' });

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe(RefusalReason.NO_PERMISSION);
  });

  it('odmawia, gdy uprawnienie zostało cofnięte', async () => {
    // Arrange
    const handler = new PermitHandler(new InMemoryPermitRepository([permit({ status: 'REVOKED' })]));
    const context = entryContext({ rawPlate: 'SB12345' });

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe(RefusalReason.NO_PERMISSION);
  });

  it('odmawia, gdy pojazd nie ma żadnego uprawnienia', async () => {
    // Arrange
    const handler = new PermitHandler(new InMemoryPermitRepository([permit({ plate: 'KR5555' })]));
    const context = entryContext({ rawPlate: 'SB12345' });

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe(RefusalReason.NO_PERMISSION);
  });

  it('pomija cofnięte uprawnienie i wybiera aktywne w innej strefie (przypadek brzegowy)', async () => {
    // Arrange
    const handler = new PermitHandler(
      new InMemoryPermitRepository([
        permit({ id: 'P-1', zoneId: 'A', status: 'REVOKED' }),
        permit({ id: 'P-2', zoneId: 'B', status: 'ACTIVE' }),
      ]),
    );
    const context = entryContext({ rawPlate: 'SB12345' });

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(true);
    expect(decision.access).toEqual({ type: 'PERMIT', zoneId: 'B' });
  });
});
