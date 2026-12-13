import { describe, expect, it } from 'vitest';
import { toCalendarDate } from '../../../../src/modules/access';

describe('toCalendarDate', () => {
  it('dopisuje zera wiodące do miesiąca i dnia', () => {
    // Arrange
    const moment = new Date(2026, 0, 5, 12, 0);

    // Act
    const date = toCalendarDate(moment);

    // Assert
    expect(date).toBe('2026-01-05');
  });

  it('o 23:59 ostatniego dnia roku zwraca ten sam dzień, a nie kolejny (przypadek brzegowy)', () => {
    // Arrange
    const moment = new Date(2026, 11, 31, 23, 59);

    // Act
    const date = toCalendarDate(moment);

    // Assert
    expect(date).toBe('2026-12-31');
  });

  it('o północy zwraca nowy dzień (przypadek brzegowy)', () => {
    // Arrange
    const moment = new Date(2027, 0, 1, 0, 0);

    // Act
    const date = toCalendarDate(moment);

    // Assert
    expect(date).toBe('2027-01-01');
  });
});
