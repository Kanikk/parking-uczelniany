/**
 * Żądanie wyjazdu przekazane przez urządzenie przy bramie wyjazdowej.
 *
 * @see UC-07, US-06
 */
export interface ExitRequest {
  /** Numer rejestracyjny w postaci wpisanej na bramie, przed normalizacją. */
  rawPlate: string;
  /** Identyfikator bramy wyjazdowej. */
  gateId: string;
  /** Chwila zgłoszenia pojazdu przy bramie. */
  at: Date;
}
