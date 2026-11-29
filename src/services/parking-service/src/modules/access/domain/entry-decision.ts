import type { GrantedAccess } from './entry-request';

export enum RefusalReason {
  INVALID_PLATE = 'INVALID_PLATE',
  ALREADY_INSIDE = 'ALREADY_INSIDE',
  NO_PERMISSION = 'NO_PERMISSION',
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

/** Wynik autoryzacji wjazdu: zgoda z podstawą wjazdu albo odmowa z przyczyną. */
export class EntryDecision {
  private constructor(
    readonly allowed: boolean,
    readonly plate: string,
    readonly access?: GrantedAccess,
    readonly reason?: RefusalReason,
    readonly sessionId?: string,
    readonly freeSpotsLeft?: number,
  ) {}

  static grant(plate: string, access: GrantedAccess): EntryDecision {
    return new EntryDecision(true, plate, access);
  }

  static refuse(plate: string, reason: RefusalReason): EntryDecision {
    return new EntryDecision(false, plate, undefined, reason);
  }

  /** Komunikat dla aplikacji bramowej. */
  get message(): string {
    return this.reason ? REFUSAL_MESSAGES[this.reason] : 'Wjazd dozwolony';
  }

  /** Czy odmowa ma trafić jako zgłoszenie do panelu ochrony. */
  get needsAttention(): boolean {
    return this.reason !== undefined && NEEDS_ATTENTION.has(this.reason);
  }

  /** Zgoda uzupełniona o skutki wjazdu: otwartą sesję i liczbę pozostałych miejsc. */
  withSession(sessionId: string, freeSpotsLeft: number): EntryDecision {
    return new EntryDecision(this.allowed, this.plate, this.access, this.reason, sessionId, freeSpotsLeft);
  }
}
