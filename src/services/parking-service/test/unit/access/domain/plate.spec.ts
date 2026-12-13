import { describe, expect, it } from 'vitest';
import { isValidPlate, normalizePlate } from '../../../../src/modules/access';

describe('normalizePlate', () => {
  it('usuwa spacje i myślniki oraz zamienia litery na wielkie', () => {
    // Arrange
    const raw = ' sb 12-345 ';

    // Act
    const plate = normalizePlate(raw);

    // Assert
    expect(plate).toBe('SB12345');
  });

  it('nie zmienia numeru, który jest już w postaci kanonicznej', () => {
    // Arrange
    const raw = 'SB12345';

    // Act
    const plate = normalizePlate(raw);

    // Assert
    expect(plate).toBe('SB12345');
  });

  it('dla pustego napisu zwraca pusty napis (przypadek brzegowy)', () => {
    // Arrange
    const raw = '';

    // Act
    const plate = normalizePlate(raw);

    // Assert
    expect(plate).toBe('');
  });
});

describe('isValidPlate', () => {
  it.each([
    ['SB12', '4 znaki - dolna granica'],
    ['SB123456', '8 znaków - górna granica'],
  ])('akceptuje numer %s (%s)', (plate) => {
    // Arrange - dane z tabeli it.each

    // Act
    const valid = isValidPlate(plate);

    // Assert
    expect(valid).toBe(true);
  });

  it.each([
    ['SB1', '3 znaki - poniżej dolnej granicy'],
    ['SB1234567', '9 znaków - powyżej górnej granicy'],
  ])('odrzuca numer %s (%s)', (plate) => {
    // Arrange - dane z tabeli it.each

    // Act
    const valid = isValidPlate(plate);

    // Assert
    expect(valid).toBe(false);
  });

  it.each([
    ['SB_123', 'znak podkreślenia'],
    ['ŁÓD1234', 'polskie litery'],
    ['sb12345', 'małe litery, numer nieznormalizowany'],
    ['', 'pusty napis'],
  ])('odrzuca niepoprawny numer "%s" (%s)', (plate) => {
    // Arrange - dane z tabeli it.each

    // Act
    const valid = isValidPlate(plate);

    // Assert
    expect(valid).toBe(false);
  });
});
