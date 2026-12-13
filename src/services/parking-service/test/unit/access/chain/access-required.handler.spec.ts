import { describe, expect, it } from 'vitest';
import { AccessRequiredHandler, RefusalReason } from '../../../../src/modules/access';
import { entryContext } from '../../../support/fixtures';

describe('AccessRequiredHandler', () => {
  it('odmawia z powodem NO_PERMISSION, gdy żadne ogniwo nie przyznało dostępu', async () => {
    // Arrange
    const handler = new AccessRequiredHandler();
    const context = entryContext();

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe(RefusalReason.NO_PERMISSION);
  });

  it('przepuszcza pojazd, gdy dostęp został już przyznany', async () => {
    // Arrange
    const handler = new AccessRequiredHandler();
    const context = entryContext();
    context.plate = 'SB12345';
    context.access = { type: 'PERMIT', zoneId: 'A' };

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(true);
    expect(decision.access).toEqual({ type: 'PERMIT', zoneId: 'A' });
  });
});
