/** Numer rejestracyjny: 4-8 znaków, wyłącznie wielkie litery A-Z i cyfry (US-03). */
const PLATE_PATTERN = /^[A-Z0-9]{4,8}$/;

/**
 * Sprowadza numer rejestracyjny do postaci kanonicznej: usuwa spacje i myślniki
 * oraz zamienia litery na wielkie. W tej postaci numery są porównywane w całym systemie.
 *
 * @param raw - numer w postaci wpisanej przez użytkownika lub przekazanej przez bramę
 * @returns numer bez spacji i myślników, zapisany wielkimi literami
 * @example
 * normalizePlate(' sb 12-345 '); // 'SB12345'
 * @see US-03
 */
export function normalizePlate(raw: string): string {
  return raw.replace(/[\s-]/g, '').toUpperCase();
}

/**
 * Sprawdza, czy znormalizowany numer rejestracyjny ma poprawny format:
 * od 4 do 8 znaków, tylko wielkie litery A-Z i cyfry.
 *
 * @param plate - numer po {@link normalizePlate}
 * @returns `true`, jeśli format jest poprawny
 * @example
 * isValidPlate('SB12345'); // true
 * isValidPlate('S1');      // false - za krótki
 * @see US-03
 */
export function isValidPlate(plate: string): boolean {
  return PLATE_PATTERN.test(plate);
}
