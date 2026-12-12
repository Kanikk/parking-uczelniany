import { describe, expect, it } from 'vitest';
import { normalizePlate } from '../../../../src/modules/access';

describe('normalizePlate', () => {
  it('usuwa spacje i myślniki oraz zamienia litery na wielkie', () => {
    // Arrange
    const raw = ' sb 12-345 ';

    // Act
    const plate = normalizePlate(raw);

    // Assert
    expect(plate).toBe('SB12345');
  });
});
