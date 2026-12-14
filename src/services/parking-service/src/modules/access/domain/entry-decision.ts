import type { GrantedAccess } from './entry-request';

/**
 * Powód odmowy wjazdu.
 *
 * @see US-05, US-07
 */
export enum RefusalReason {
  /** Numer rejestracyjny ma niepoprawny format (UC-06, sytuacja 2a). */
  INVALID_PLATE = 'INVALID_PLATE',
  /** Pojazd ma już otwartą sesję postoju (UC-06, scenariusz 3a). */
  ALREADY_INSIDE = 'ALREADY_INSIDE',
  /** Pojazd nie ma ważnego uprawnienia ani przepustki (UC-06, sytuacja 3b). */
  NO_PERMISSION = 'NO_PERMISSION',
  /** W strefie nie ma wolnych miejsc (UC-06, scenariusz 4a). */
  NO_FREE_SPOTS = 'NO_FREE_SPOTS',
}

const REFUSAL_MESSAGES: Record<RefusalReason, string> = {
  [RefusalReason.INVALID_PLATE]: 'Nierozpoznany numer rejestracyjny',
  [RefusalReason.ALREADY_INSIDE]: 'Pojazd jest już na parkingu',
  [RefusalReason.NO_PERMISSION]: 'Brak uprawnienia do wjazdu',
  [RefusalReason.NO_FREE_SPOTS]: 'Brak wolnych miejsc',
};

/**
 * Odmowy, przy których ochrona dostaje zgłoszenie (US-05, US-07).
 * ALREADY_INSIDE zwykle oznacza niezarejestrowany wyjazd, więc też wymaga wyjaśnienia.
 */
const NEEDS_ATTENTION = new Set<RefusalReason>([
  RefusalReason.INVALID_PLATE,
  RefusalReason.NO_PERMISSION,
  RefusalReason.ALREADY_INSIDE,
]);

/**
 * Wynik autoryzacji wjazdu: zgoda albo odmowa z powodem.
 * Obiekt jest niezmienny - metody zwracają nowe instancje.
 * Tworzy się go wyłącznie metodami {@link EntryDecision.grant} i {@link EntryDecision.refuse}.
 */
export class EntryDecision {
  private constructor(
    /** Czy szlaban ma zostać podniesiony. */
    readonly allowed: boolean,
    /** Numer rejestracyjny, którego dotyczy decyzja. */
    readonly plate: string,
    /** Przyznany dostęp; ustawiony tylko przy zgodzie. */
    readonly access?: GrantedAccess,
    /** Powód odmowy; ustawiony tylko przy odmowie. */
    readonly reason?: RefusalReason,
    /** Identyfikator otwartej sesji postoju; ustawiany po zapisaniu wjazdu. */
    readonly sessionId?: string,
    /** Liczba wolnych miejsc w strefie po wjeździe; do pokazania na bramie (UC-06 krok 7). */
    readonly freeSpotsLeft?: number,
  ) {}

  /**
   * Tworzy decyzję o zgodzie na wjazd.
   *
   * @param plate - numer rejestracyjny w postaci kanonicznej
   * @param access - przyznany dostęp (podstawa i strefa)
   * @returns decyzja z `allowed === true`
   */
  static grant(plate: string, access: GrantedAccess): EntryDecision {
    return new EntryDecision(true, plate, access);
  }

  /**
   * Tworzy decyzję o odmowie wjazdu.
   *
   * @param plate - numer rejestracyjny (przy błędnym formacie - w postaci po normalizacji)
   * @param reason - powód odmowy
   * @returns decyzja z `allowed === false`
   */
  static refuse(plate: string, reason: RefusalReason): EntryDecision {
    return new EntryDecision(false, plate, undefined, reason);
  }

  /** Komunikat dla kierowcy wyświetlany na urządzeniu wjazdowym. */
  get message(): string {
    return this.reason ? REFUSAL_MESSAGES[this.reason] : 'Wjazd dozwolony';
  }

  /** Czy odmowa ma trafić jako zgłoszenie do panelu ochrony. */
  get needsAttention(): boolean {
    return this.reason !== undefined && NEEDS_ATTENTION.has(this.reason);
  }

  /**
   * Uzupełnia decyzję o dane zapisanej sesji postoju.
   *
   * @param sessionId - identyfikator otwartej sesji
   * @param freeSpotsLeft - liczba wolnych miejsc w strefie po wjeździe
   * @returns nowa decyzja; bieżący obiekt pozostaje bez zmian
   */
  withSession(sessionId: string, freeSpotsLeft: number): EntryDecision {
    return new EntryDecision(this.allowed, this.plate, this.access, this.reason, sessionId, freeSpotsLeft);
  }
}
