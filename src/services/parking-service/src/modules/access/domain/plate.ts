/**
 * Numer rejestracyjny: litery i cyfry, 4-8 znaków, zapisywany wielkimi literami bez spacji (US-03, US-19).
 */
const PLATE_PATTERN = /^[A-Z0-9]{4,8}$/;

export function normalizePlate(raw: string): string {
  return raw.replace(/[\s-]/g, '').toUpperCase();
}

export function isValidPlate(plate: string): boolean {
  return PLATE_PATTERN.test(plate);
}
