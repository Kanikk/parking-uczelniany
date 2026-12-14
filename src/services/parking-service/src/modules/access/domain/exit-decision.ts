/**
 * Powód odmowy wyjazdu. Każda odmowa wyjazdu trafia do ochrony,
 * bo pojazd stoi przed zamkniętym szlabanem i ktoś musi wyjaśnić sytuację.
 *
 * @see US-06, UC-07
 */
export enum ExitRefusalReason {
  /** Numer rejestracyjny ma niepoprawny format (tablica nierozpoznana). */
  INVALID_PLATE = 'INVALID_PLATE',
  /** Pojazd nie ma otwartej sesji postoju (np. wjechał bez rejestracji wjazdu). */
  NO_OPEN_SESSION = 'NO_OPEN_SESSION',
  /** Czas wyjazdu jest wcześniejszy niż czas wjazdu z sesji (błędne dane z bramy). */
  EXIT_BEFORE_ENTRY = 'EXIT_BEFORE_ENTRY',
}

const REFUSAL_MESSAGES: Record<ExitRefusalReason, string> = {
  [ExitRefusalReason.INVALID_PLATE]: 'Nierozpoznany numer rejestracyjny',
  [ExitRefusalReason.NO_OPEN_SESSION]: 'Brak otwartej sesji postoju',
  [ExitRefusalReason.EXIT_BEFORE_ENTRY]: 'Czas wyjazdu wcześniejszy niż czas wjazdu',
};

/**
 * Wynik autoryzacji wyjazdu: zgoda z danymi zamkniętej sesji albo odmowa z powodem.
 * Obiekt jest niezmienny; tworzy się go metodami {@link ExitDecision.allow} i {@link ExitDecision.refuse}.
 *
 * @see US-06, UC-07
 */
export class ExitDecision {
  private constructor(
    /** Czy szlaban wyjazdowy ma zostać podniesiony. */
    readonly allowed: boolean,
    /** Numer rejestracyjny w postaci kanonicznej. */
    readonly plate: string,
    /** Powód odmowy; ustawiony tylko przy odmowie. */
    readonly reason?: ExitRefusalReason,
    /** Identyfikator zamkniętej sesji postoju; ustawiony tylko przy zgodzie. */
    readonly sessionId?: string,
    /** Strefa, w której zwolniono miejsce; ustawiona tylko przy zgodzie. */
    readonly zoneId?: string,
    /** Liczba wolnych miejsc w strefie po wyjeździe; ustawiona tylko przy zgodzie. */
    readonly freeSpotsLeft?: number,
  ) {}

  /**
   * Tworzy decyzję o zgodzie na wyjazd.
   *
   * @param plate - numer rejestracyjny w postaci kanonicznej
   * @param sessionId - identyfikator zamkniętej sesji
   * @param zoneId - strefa, w której zwolniono miejsce
   * @param freeSpotsLeft - liczba wolnych miejsc w strefie po wyjeździe
   * @returns decyzja z `allowed === true`
   */
  static allow(plate: string, sessionId: string, zoneId: string, freeSpotsLeft: number): ExitDecision {
    return new ExitDecision(true, plate, undefined, sessionId, zoneId, freeSpotsLeft);
  }

  /**
   * Tworzy decyzję o odmowie wyjazdu.
   *
   * @param plate - numer rejestracyjny (po normalizacji)
   * @param reason - powód odmowy
   * @returns decyzja z `allowed === false`
   */
  static refuse(plate: string, reason: ExitRefusalReason): ExitDecision {
    return new ExitDecision(false, plate, reason);
  }

  /** Komunikat wyświetlany na urządzeniu przy bramie wyjazdowej. */
  get message(): string {
    return this.reason ? REFUSAL_MESSAGES[this.reason] : 'Wyjazd dozwolony';
  }

  /** Czy decyzja ma trafić jako zgłoszenie do panelu ochrony (każda odmowa wyjazdu). */
  get needsAttention(): boolean {
    return this.reason !== undefined;
  }
}
