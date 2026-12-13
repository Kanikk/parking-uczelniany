import { describe, expect, it } from 'vitest';
import { AlreadyInsideHandler, RefusalReason } from '../../../../src/modules/access';
import { InMemorySessionRepository } from '../../../../src/modules/access/infrastructure/in-memory/in-memory-adapters';
import { entryContext, NOW } from '../../../support/fixtures';

describe('AlreadyInsideHandler', () => {
  it('przepuszcza pojazd, który nie ma otwartej sesji', async () => {
    // Arrange
    const handler = new AlreadyInsideHandler(new InMemorySessionRepository());
    const context = entryContext({ rawPlate: 'SB12345' });
    context.access = { type: 'PERMIT', zoneId: 'A' };

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(true);
  });

  it('odmawia z powodem ALREADY_INSIDE i zgłasza ochronie, gdy pojazd ma otwartą sesję', async () => {
    // Arrange
    const sessions = new InMemorySessionRepository();
    await sessions.open({ plate: 'SB12345', zoneId: 'A', accessType: 'PERMIT', gateId: 'BRAMA-1', enteredAt: NOW });
    const handler = new AlreadyInsideHandler(sessions);
    const context = entryContext({ rawPlate: 'SB12345' });

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe(RefusalReason.ALREADY_INSIDE);
    expect(decision.needsAttention).toBe(true);
  });

  it('nie blokuje pojazdu, którego poprzednia sesja jest już zamknięta (przypadek brzegowy)', async () => {
    // Arrange
    const sessions = new InMemorySessionRepository();
    sessions.sessions.push({
      id: 'S-1',
      plate: 'SB12345',
      zoneId: 'A',
      accessType: 'PERMIT',
      gateId: 'BRAMA-1',
      enteredAt: new Date(2026, 11, 2, 8, 0),
      exitedAt: new Date(2026, 11, 2, 16, 0),
    });
    const handler = new AlreadyInsideHandler(sessions);
    const context = entryContext({ rawPlate: 'SB12345' });
    context.access = { type: 'PERMIT', zoneId: 'A' };

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(true);
  });
});
