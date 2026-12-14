/**
 * Data kalendarzowa w formacie `RRRR-MM-DD`, bez godziny i strefy czasowej.
 * W tym formacie zapisujemy ważność uprawnień i dzień wizyty gościa,
 * dzięki czemu daty można porównywać jak zwykłe napisy.
 */
export type CalendarDate = string;

/**
 * Podstawa, na której pojazd wjeżdża na parking.
 * - `PERMIT` - stałe uprawnienie do parkowania (abonament) nadane przez administratora,
 * - `GUEST_PASS` - jednorazowa przepustka gościa na konkretny dzień.
 */
export type AccessType = 'PERMIT' | 'GUEST_PASS';

/**
 * Status uprawnienia do parkowania.
 * - `ACTIVE` - uprawnienie obowiązuje (o ile nie minęła data `validUntil`),
 * - `REVOKED` - cofnięte przez administratora,
 * - `EXPIRED` - oznaczone jako wygasłe.
 */
export type PermitStatus = 'ACTIVE' | 'REVOKED' | 'EXPIRED';

/**
 * Uprawnienie do parkowania pojazdu w jednej strefie.
 *
 * @see US-04, UC-04
 */
export interface Permit {
  /** Identyfikator uprawnienia. */
  id: string;
  /** Numer rejestracyjny w postaci kanonicznej (zob. {@link normalizePlate}). */
  plate: string;
  /** Strefa, w której pojazd może parkować. */
  zoneId: string;
  /** Aktualny status uprawnienia. */
  status: PermitStatus;
  /** Ostatni dzień ważności (włącznie). */
  validUntil: CalendarDate;
}

/**
 * Status przepustki gościa.
 * - `ISSUED` - wydana i jeszcze niewykorzystana,
 * - `CANCELLED` - anulowana przez pracownika, który zgłosił gościa,
 * - `USED` - wykorzystana.
 */
export type GuestPassStatus = 'ISSUED' | 'CANCELLED' | 'USED';

/**
 * Jednorazowa przepustka gościa, ważna tylko w dniu wizyty.
 *
 * @see US-10, UC-09
 */
export interface GuestPass {
  /** Identyfikator przepustki. */
  id: string;
  /** Numer rejestracyjny pojazdu gościa w postaci kanonicznej. */
  plate: string;
  /** Strefa, w której gość może zaparkować. */
  zoneId: string;
  /** Aktualny status przepustki. */
  status: GuestPassStatus;
  /** Dzień wizyty - jedyny dzień, w którym przepustka uprawnia do wjazdu. */
  visitDate: CalendarDate;
}

/**
 * Sesja postoju: czas od wjazdu do wyjazdu jednego pojazdu.
 * Sesja jest otwarta, dopóki nie ma ustawionego pola `exitedAt`.
 *
 * @see US-05, US-06
 */
export interface ParkingSession {
  /** Identyfikator sesji. */
  id: string;
  /** Numer rejestracyjny pojazdu w postaci kanonicznej. */
  plate: string;
  /** Strefa, w której pojazd parkuje. */
  zoneId: string;
  /** Podstawa wjazdu (uprawnienie albo przepustka gościa). */
  accessType: AccessType;
  /** Brama, przez którą pojazd wjechał. */
  gateId: string;
  /** Chwila wjazdu. */
  enteredAt: Date;
  /** Chwila wyjazdu; brak oznacza, że pojazd jest nadal na parkingu. */
  exitedAt?: Date;
}

/**
 * Zamienia chwilę w czasie na datę kalendarzową w czasie lokalnym.
 *
 * @param moment - chwila, np. czas wjazdu pojazdu
 * @returns data w formacie `RRRR-MM-DD` z zerami wiodącymi
 * @example
 * toCalendarDate(new Date(2026, 0, 5, 12, 0)); // '2026-01-05'
 */
export function toCalendarDate(moment: Date): CalendarDate {
  const y = moment.getFullYear();
  const m = String(moment.getMonth() + 1).padStart(2, '0');
  const d = String(moment.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
