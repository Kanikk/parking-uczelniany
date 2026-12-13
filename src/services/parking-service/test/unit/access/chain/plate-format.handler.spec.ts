import { describe, expect, it, vi } from 'vitest';
import { AccessRequiredHandler, PlateFormatHandler, RefusalReason } from '../../../../src/modules/access';
import { entryContext } from '../../../support/fixtures';

describe('PlateFormatHandler', () => {
  it('normalizuje poprawny numer i przekazuje kontekst do następnego ogniwa', async () => {
    // Arrange
    const handler = new PlateFormatHandler();
    const next = new AccessRequiredHandler();
    const nextHandle = vi.spyOn(next, 'handle');
    handler.setNext(next);
    const context = entryContext({ rawPlate: 'sb 12345' });

    // Act
    await handler.handle(context);

    // Assert
    expect(context.plate).toBe('SB12345');
    expect(nextHandle).toHaveBeenCalledWith(context);
  });

  it('odmawia wjazdu z powodem INVALID_PLATE, gdy numer jest za krótki', async () => {
    // Arrange
    const handler = new PlateFormatHandler();
    const context = entryContext({ rawPlate: 'S1' });
    const next = new AccessRequiredHandler();
    const nextHandle = vi.spyOn(next, 'handle');
    handler.setNext(next);

    // Act
    const decision = await handler.handle(context);

    // Assert
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe(RefusalReason.INVALID_PLATE);
    expect(nextHandle).not.toHaveBeenCalled();
    expect(decision.plate).toBe('S1');
    expect(decision.needsAttention).toBe(true);
  });
});
